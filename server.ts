import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import type { ImprovedResume, JobMatchResult, ResumeInput } from './src/types/resume.ts';
import { analyzeJobMatch, generateImprovedResume } from './server/gemini.ts';
import { isEmailConfigured, sendPasswordResetEmail, sendWelcomeEmail } from './server/email.ts';
import {
  authenticateUser,
  canUserGenerate,
  canUserScanJob,
  consumePasswordResetToken,
  createPasswordResetToken,
  createSessionToken,
  deleteResumeForUser,
  deleteUserAccount,
  FREE_GENERATION_LIMIT,
  FREE_JOB_SCAN_LIMIT,
  getAnalyticsSummary,
  getGuestQuota,
  getResumeForUser,
  getUserById,
  listResumesForUser,
  recordGuestGeneration,
  recordGuestJobScan,
  recordUserGeneration,
  recordUserJobScan,
  registerUser,
  trackAnalyticsEvent,
  upgradeUserToPro,
  upsertResumeForUser,
  verifySessionToken,
} from './server/store.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

function extractBearerUserId(req: express.Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  if (!token) return null;
  return verifySessionToken(token);
}

function getGuestKey(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  const rawIp =
    (typeof forwarded === 'string' ? forwarded.split(',')[0]?.trim() : undefined) ||
    req.ip ||
    'local-guest';
  return `guest:${rawIp}`;
}

function getSafeOrigin(req: express.Request): string {
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const proto = req.protocol || 'https';
  const host = req.get('x-forwarded-host') || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function isValidEmail(email: unknown): email is string {
  return (
    typeof email === 'string' &&
    email.trim().length >= 5 &&
    email.trim().length <= 160 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  );
}

function sanitizeResumeInput(raw: unknown): ResumeInput | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  if (typeof obj.fullName !== 'string' || obj.fullName.trim().length === 0) return null;
  if (typeof obj.targetJobTitle !== 'string' || obj.targetJobTitle.trim().length === 0) return null;

  const workHistoryRaw = Array.isArray(obj.workHistory) ? obj.workHistory : [];
  const educationRaw = Array.isArray(obj.education) ? obj.education : [];

  const workHistory = workHistoryRaw
    .slice(0, 15)
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id.trim() ? item.id.slice(0, 64) : `job-${idx + 1}`,
      company: typeof item.company === 'string' ? item.company.slice(0, 140) : '',
      role: typeof item.role === 'string' ? item.role.slice(0, 140) : '',
      dates: typeof item.dates === 'string' ? item.dates.slice(0, 80) : '',
      bullets: typeof item.bullets === 'string' ? item.bullets.slice(0, 4000) : '',
    }))
    .filter((job) => job.company.trim() || job.role.trim() || job.bullets.trim());

  if (workHistory.length === 0) return null;

  const education = educationRaw
    .slice(0, 10)
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id.trim() ? item.id.slice(0, 64) : `edu-${idx + 1}`,
      school: typeof item.school === 'string' ? item.school.slice(0, 160) : '',
      degree: typeof item.degree === 'string' ? item.degree.slice(0, 160) : '',
      dates: typeof item.dates === 'string' ? item.dates.slice(0, 80) : '',
      details: typeof item.details === 'string' ? item.details.slice(0, 300) : '',
    }));

  return {
    fullName: obj.fullName.trim().slice(0, 120),
    targetJobTitle: obj.targetJobTitle.trim().slice(0, 120),
    yearsExperience: typeof obj.yearsExperience === 'string' ? obj.yearsExperience.slice(0, 40) : '',
    contactInfo: typeof obj.contactInfo === 'string' ? obj.contactInfo.slice(0, 200) : '',
    workHistory,
    education,
    skills: typeof obj.skills === 'string' ? obj.skills.slice(0, 2000) : '',
  };
}

function mapAiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw === 'GEMINI_API_KEY_MISSING') {
    return {
      status: 503,
      message:
        'The AI service is not connected yet. Please make sure your GEMINI_API_KEY is added in Settings > Secrets.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'The AI service is temporarily busy. Your resume inputs are safe—please wait a moment and try again.',
    };
  }
  if (raw.includes('403') || raw.includes('400') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 502,
      message:
        'The AI service could not verify the API key. Your resume inputs are safe—please check Settings > Secrets.',
    };
  }
  return {
    status: 502,
    message:
      'We could not reach the AI writing service right now. Your inputs have been kept safe—please try again.',
  };
}

// --- Auth routes ---
app.post('/api/auth/signup', (req, res) => {
  const { email, password, name } = req.body ?? {};
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    return;
  }
  const cleanName = typeof name === 'string' && name.trim() ? name.trim().slice(0, 100) : email.split('@')[0];
  try {
    const user = registerUser(email, password, cleanName);
    trackAnalyticsEvent('signups');
    void sendWelcomeEmail(user.email, user.name);
    const token = createSessionToken(user.id);
    res.status(201).json({ user, token });
  } catch (err) {
    if (err instanceof Error && err.message === 'ACCOUNT_EXISTS') {
      res.status(409).json({ error: 'An account with that email already exists. Please log in instead.' });
      return;
    }
    res.status(500).json({ error: 'Could not create your account. Please try again.' });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body ?? {};
  if (!isValidEmail(email) || typeof password !== 'string' || !password) {
    res.status(400).json({ error: 'Please enter both your email and password.' });
    return;
  }
  const user = authenticateUser(email, password);
  if (!user) {
    res.status(401).json({ error: 'Email or password did not match. Please try again.' });
    return;
  }
  const token = createSessionToken(user.id);
  res.json({ user, token });
});

app.get('/api/auth/me', (req, res) => {
  const userId = extractBearerUserId(req);
  if (!userId) {
    const guest = getGuestQuota(getGuestKey(req));
    res.json({ user: null, guest });
    return;
  }
  const user = getUserById(userId);
  if (!user) {
    res.status(401).json({ error: 'Your session has expired. Please log in again.' });
    return;
  }
  res.json({ user, guest: null });
});

app.delete('/api/auth/account', (req, res) => {
  const userId = extractBearerUserId(req);
  if (!userId) {
    res.status(401).json({ error: 'Please log in first.' });
    return;
  }
  const deleted = deleteUserAccount(userId);
  if (!deleted) {
    res.status(404).json({ error: 'User account not found.' });
    return;
  }
  res.json({ ok: true });
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const { email } = req.body ?? {};
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  if (!isEmailConfigured()) {
    res.status(400).json({
      configured: false,
      error:
        'Password reset emails require RESEND_API_KEY in Settings > Secrets so reset links can be delivered safely.',
    });
    return;
  }

  const created = createPasswordResetToken(email);
  if (created) {
    const origin = getSafeOrigin(req);
    const resetUrl = `${origin}/?reset_token=${created.token}`;
    const sendResult = await sendPasswordResetEmail(email.trim().toLowerCase(), resetUrl);
    if (!sendResult.sent && sendResult.error) {
      res.status(502).json({ error: 'Could not send reset email right now. Please try again.' });
      return;
    }
  }

  res.json({
    ok: true,
    message: 'If an account exists for that email, we sent a password reset link.',
  });
});

app.post('/api/auth/reset-password', (req, res) => {
  const { token, password } = req.body ?? {};
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token.trim())) {
    res.status(400).json({ error: 'This password reset link is invalid or has expired.' });
    return;
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    res.status(400).json({ error: 'New password must be at least 8 characters long.' });
    return;
  }
  const ok = consumePasswordResetToken(token.trim(), password);
  if (!ok) {
    res.status(400).json({ error: 'This password reset link is invalid or has expired.' });
    return;
  }
  res.json({ ok: true, message: 'Your password has been updated. You can now log in.' });
});

// --- Resume AI Generation ---
app.post('/api/resume/improve', async (req, res) => {
  const input = sanitizeResumeInput(req.body?.input);
  if (!input) {
    res.status(400).json({
      error: 'Please fill in your full name, target job title, and at least one work experience entry.',
    });
    return;
  }

  const userId = extractBearerUserId(req);
  const guestKey = getGuestKey(req);

  if (userId) {
    const { allowed, user } = canUserGenerate(userId);
    if (!user) {
      res.status(401).json({ error: 'Session expired. Please log in again.' });
      return;
    }
    if (!allowed) {
      res.status(403).json({
        code: 'LIMIT_REACHED',
        error: `You've used your ${FREE_GENERATION_LIMIT} free resume generation for this month. Upgrade to Pro ($9/month) for unlimited resume generations.`,
      });
      return;
    }
  } else {
    const guest = getGuestQuota(guestKey);
    if (guest.generationsRemaining <= 0) {
      res.status(403).json({
        code: 'LIMIT_REACHED',
        error: `You've used your ${FREE_GENERATION_LIMIT} free trial generation this month. Create an account or upgrade to Pro ($9/month) to keep going.`,
      });
      return;
    }
  }

  try {
    const improved = await generateImprovedResume(input);
    let updatedUser = null;
    let savedResume = null;

    if (userId) {
      updatedUser = recordUserGeneration(userId);
      const resumeId = typeof req.body?.resumeId === 'string' ? req.body.resumeId : undefined;
      savedResume = upsertResumeForUser(userId, {
        id: resumeId,
        input,
        improved,
      });
    } else {
      recordGuestGeneration(guestKey);
    }
    trackAnalyticsEvent('generations');

    res.json({
      improved,
      user: updatedUser,
      guest: userId ? null : getGuestQuota(guestKey),
      savedResume,
    });
  } catch (err) {
    console.error('Resume improvement error:', err instanceof Error ? err.message : err);
    const mapped = mapAiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// --- Job Match Scanner ---
app.post('/api/resume/job-match', async (req, res) => {
  const resumeText = typeof req.body?.resumeText === 'string' ? req.body.resumeText.trim() : '';
  const jobDescription =
    typeof req.body?.jobDescription === 'string' ? req.body.jobDescription.trim() : '';

  if (resumeText.length < 30) {
    res.status(400).json({ error: 'Please create or open a resume before running a job match scan.' });
    return;
  }
  if (jobDescription.length < 40) {
    res.status(400).json({ error: 'Please paste a full job description (at least a few sentences) to compare.' });
    return;
  }

  const userId = extractBearerUserId(req);
  const guestKey = getGuestKey(req);

  if (userId) {
    const { allowed, user } = canUserScanJob(userId);
    if (!user) {
      res.status(401).json({ error: 'Session expired. Please log in again.' });
      return;
    }
    if (!allowed) {
      res.status(403).json({
        code: 'LIMIT_REACHED',
        error: `You've used your ${FREE_JOB_SCAN_LIMIT} free trial job match scan this month. Upgrade to Pro ($9/month) for unlimited job match scans.`,
      });
      return;
    }
  } else {
    const guest = getGuestQuota(guestKey);
    if (guest.jobScansRemaining <= 0) {
      res.status(403).json({
        code: 'LIMIT_REACHED',
        error: 'You have used your free trial job match scan. Upgrade to Pro ($9/month) for unlimited job match scans.',
      });
      return;
    }
  }

  try {
    const result = await analyzeJobMatch(resumeText.slice(0, 12000), jobDescription.slice(0, 12000));
    let updatedUser = null;

    if (userId) {
      updatedUser = recordUserJobScan(userId);
    } else {
      recordGuestJobScan(guestKey);
    }
    trackAnalyticsEvent('jobScans');

    res.json({
      result,
      user: updatedUser,
      guest: userId ? null : getGuestQuota(guestKey),
    });
  } catch (err) {
    console.error('Job match scan error:', err instanceof Error ? err.message : err);
    const mapped = mapAiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// --- Saved Resumes CRUD (Authenticated) ---
app.get('/api/resumes', (req, res) => {
  const userId = extractBearerUserId(req);
  if (!userId) {
    res.status(401).json({ error: 'Please log in to view your saved resumes.' });
    return;
  }
  res.json({ resumes: listResumesForUser(userId) });
});

app.post('/api/resumes', (req, res) => {
  const userId = extractBearerUserId(req);
  if (!userId) {
    res.status(401).json({ error: 'Please log in to save resumes to your account.' });
    return;
  }

  const input = sanitizeResumeInput(req.body?.input);
  if (!input) {
    res.status(400).json({ error: 'Resume name, target job title, and work history are required.' });
    return;
  }

  const improved = (req.body?.improved ?? null) as ImprovedResume | null;
  const lastJobMatch = (req.body?.lastJobMatch ?? undefined) as JobMatchResult | null | undefined;
  const id = typeof req.body?.id === 'string' ? req.body.id : undefined;
  const title = typeof req.body?.title === 'string' ? req.body.title : undefined;

  const saved = upsertResumeForUser(userId, {
    id,
    title,
    input,
    improved,
    lastJobMatch,
  });
  res.json({ resume: saved });
});

app.get('/api/resumes/:id', (req, res) => {
  const userId = extractBearerUserId(req);
  if (!userId) {
    res.status(401).json({ error: 'Please log in first.' });
    return;
  }
  const found = getResumeForUser(userId, req.params.id);
  if (!found) {
    res.status(404).json({ error: 'Resume not found.' });
    return;
  }
  res.json({ resume: found });
});

app.delete('/api/resumes/:id', (req, res) => {
  const userId = extractBearerUserId(req);
  if (!userId) {
    res.status(401).json({ error: 'Please log in first.' });
    return;
  }
  const removed = deleteResumeForUser(userId, req.params.id);
  if (!removed) {
    res.status(404).json({ error: 'Resume not found.' });
    return;
  }
  res.json({ ok: true });
});

// --- Stripe Checkout Billing (Zero card details stored locally) ---
app.get('/api/billing/status', (_req, res) => {
  res.json({
    stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY.trim()),
  });
});

app.post('/api/billing/create-checkout', async (req, res) => {
  const userId = extractBearerUserId(req);
  if (!userId) {
    res.status(401).json({ error: 'Please log in or sign up before upgrading to Pro.' });
    return;
  }
  const user = getUserById(userId);
  if (!user) {
    res.status(401).json({ error: 'User account not found.' });
    return;
  }
  if (user.plan === 'pro') {
    res.json({ alreadyPro: true, user });
    return;
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!stripeKey) {
    res.status(400).json({
      configured: false,
      error:
        'Live card checkout requires STRIPE_SECRET_KEY in Settings > Secrets. ResumeSpark never stores payment details directly.',
    });
    return;
  }

  try {
    const origin = getSafeOrigin(req);
    const params = new URLSearchParams({
      mode: 'subscription',
      'line_items[0][price_data][currency]': 'usd',
      'line_items[0][price_data][product_data][name]': 'ResumeSpark Pro',
      'line_items[0][price_data][product_data][description]':
        'Unlimited AI resume generations, all PDF downloads, and unlimited job match scans.',
      'line_items[0][price_data][unit_amount]': '900',
      'line_items[0][price_data][recurring][interval]': 'month',
      'line_items[0][quantity]': '1',
      customer_email: user.email,
      client_reference_id: user.id,
      success_url: `${origin}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?checkout=canceled`,
    });

    const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const data = (await stripeRes.json()) as { url?: string; error?: { message?: string } };
    if (!stripeRes.ok || !data.url) {
      res.status(502).json({
        error: data.error?.message || 'Could not start secure checkout session. Please try again.',
      });
      return;
    }

    res.json({ configured: true, url: data.url });
  } catch (err) {
    console.error('Stripe checkout creation failed:', err instanceof Error ? err.message : err);
    res.status(502).json({ error: 'Failed to connect to secure billing provider.' });
  }
});

app.post('/api/billing/verify-session', async (req, res) => {
  const userId = extractBearerUserId(req);
  if (!userId) {
    res.status(401).json({ error: 'Please log in to verify your subscription.' });
    return;
  }

  const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId.trim() : '';
  if (!sessionId || !/^cs_[a-zA-Z0-9_]+$/.test(sessionId)) {
    res.status(400).json({ error: 'Invalid checkout session reference.' });
    return;
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!stripeKey) {
    res.status(400).json({ error: 'Billing service is not configured.' });
    return;
  }

  try {
    const stripeRes = await fetch(`https://api.stripe.com/v1/checkout/sessions/${sessionId}`, {
      headers: {
        Authorization: `Bearer ${stripeKey}`,
      },
    });
    const session = (await stripeRes.json()) as {
      payment_status?: string;
      client_reference_id?: string;
      customer?: string;
      subscription?: string;
    };

    if (!stripeRes.ok) {
      res.status(400).json({ error: 'Could not verify payment session.' });
      return;
    }
    if (session.client_reference_id !== userId) {
      res.status(403).json({ error: 'This checkout session does not match your account.' });
      return;
    }
    if (session.payment_status !== 'paid') {
      res.status(402).json({ error: 'Payment has not completed yet.' });
      return;
    }

    const updated = upgradeUserToPro(
      userId,
      typeof session.customer === 'string' ? session.customer : undefined,
      typeof session.subscription === 'string' ? session.subscription : undefined,
    );
    trackAnalyticsEvent('upgrades');
    res.json({ user: updated });
  } catch (err) {
    console.error('Stripe session verification failed:', err instanceof Error ? err.message : err);
    res.status(502).json({ error: 'Failed to verify payment with billing provider.' });
  }
});

// --- Basic Analytics ---
app.post('/api/analytics/visit', (_req, res) => {
  trackAnalyticsEvent('visits');
  res.json({ ok: true });
});

app.get('/api/analytics/summary', (req, res) => {
  const userId = extractBearerUserId(req);
  if (!userId) {
    res.status(401).json({ error: 'Please log in to view analytics.' });
    return;
  }
  res.json({ summary: getAnalyticsSummary() });
});

// --- Vite / Static Frontend Serving ---
async function startServer() {
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ResumeSpark server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

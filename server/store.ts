import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  ImprovedResume,
  JobMatchResult,
  PlanTier,
  ResumeInput,
  SavedResumeRecord,
  UserProfile,
} from '../src/types/resume.ts';

export const FREE_GENERATION_LIMIT = 1;
export const FREE_JOB_SCAN_LIMIT = 1;

interface StoredUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  salt: string;
  plan: PlanTier;
  monthKey: string;
  generationsThisMonth: number;
  jobScansThisMonth: number;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  createdAt: string;
}

interface GuestUsage {
  monthKey: string;
  generations: number;
  jobScans: number;
}

interface PasswordResetToken {
  userId: string;
  tokenHash: string;
  expiresAt: number;
}

export interface AnalyticsSummary {
  visits: number;
  signups: number;
  generations: number;
  jobScans: number;
  upgrades: number;
}

interface StoreData {
  users: StoredUser[];
  resumes: SavedResumeRecord[];
  guestUsage: Record<string, GuestUsage>;
  passwordResets: PasswordResetToken[];
  analytics: AnalyticsSummary;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_FILE = path.resolve(DATA_DIR, 'resumespark.json');

if (!STORE_FILE.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store path configuration.');
}

const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

export function currentMonthKey(): string {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function loadStore(): StoreData {
  const emptyAnalytics: AnalyticsSummary = {
    visits: 0,
    signups: 0,
    generations: 0,
    jobScans: 0,
    upgrades: 0,
  };
  try {
    if (!fs.existsSync(STORE_FILE)) {
      return {
        users: [],
        resumes: [],
        guestUsage: {},
        passwordResets: [],
        analytics: emptyAnalytics,
      };
    }
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      resumes: Array.isArray(parsed.resumes) ? parsed.resumes : [],
      guestUsage:
        parsed.guestUsage && typeof parsed.guestUsage === 'object' ? parsed.guestUsage : {},
      passwordResets: Array.isArray(parsed.passwordResets) ? parsed.passwordResets : [],
      analytics:
        parsed.analytics && typeof parsed.analytics === 'object'
          ? { ...emptyAnalytics, ...parsed.analytics }
          : emptyAnalytics,
    };
  } catch {
    return {
      users: [],
      resumes: [],
      guestUsage: {},
      passwordResets: [],
      analytics: emptyAnalytics,
    };
  }
}

let storeCache: StoreData = loadStore();

function persistStore(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpFile = path.resolve(DATA_DIR, `resumespark.${crypto.randomUUID()}.tmp`);
    if (!tmpFile.startsWith(DATA_DIR + path.sep)) {
      throw new Error('Invalid temp store path.');
    }
    fs.writeFileSync(tmpFile, JSON.stringify(storeCache, null, 2), 'utf8');
    fs.renameSync(tmpFile, STORE_FILE);
  } catch (err) {
    console.error('Failed to persist store data:', err instanceof Error ? err.message : err);
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function syncUserMonth(user: StoredUser): void {
  const month = currentMonthKey();
  if (user.monthKey !== month) {
    user.monthKey = month;
    user.generationsThisMonth = 0;
    user.jobScansThisMonth = 0;
    persistStore();
  }
}

export function toPublicUser(user: StoredUser): UserProfile {
  syncUserMonth(user);
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    plan: user.plan,
    monthKey: user.monthKey,
    generationsThisMonth: user.generationsThisMonth,
    jobScansThisMonth: user.jobScansThisMonth,
    freeGenerationLimit: FREE_GENERATION_LIMIT,
    freeJobScanLimit: FREE_JOB_SCAN_LIMIT,
    createdAt: user.createdAt,
  };
}

export function createSessionToken(userId: string): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp }), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      uid?: string;
      exp?: number;
    };
    if (!parsed.uid || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed.uid;
  } catch {
    return null;
  }
}

export function registerUser(email: string, password: string, name: string): UserProfile {
  const cleanEmail = normalizeEmail(email);
  const existing = storeCache.users.find((u) => u.email === cleanEmail);
  if (existing) {
    throw new Error('ACCOUNT_EXISTS');
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const user: StoredUser = {
    id: crypto.randomUUID(),
    email: cleanEmail,
    name: name.trim(),
    passwordHash: hashPassword(password, salt),
    salt,
    plan: 'free',
    monthKey: currentMonthKey(),
    generationsThisMonth: 0,
    jobScansThisMonth: 0,
    createdAt: new Date().toISOString(),
  };

  storeCache.users.push(user);
  persistStore();
  return toPublicUser(user);
}

export function authenticateUser(email: string, password: string): UserProfile | null {
  const cleanEmail = normalizeEmail(email);
  const user = storeCache.users.find((u) => u.email === cleanEmail);
  if (!user) return null;
  if (!verifyPassword(password, user.salt, user.passwordHash)) {
    return null;
  }
  return toPublicUser(user);
}

export function getUserById(userId: string): UserProfile | null {
  const user = storeCache.users.find((u) => u.id === userId);
  return user ? toPublicUser(user) : null;
}

export function canUserGenerate(userId: string): { allowed: boolean; user: UserProfile | null } {
  const user = storeCache.users.find((u) => u.id === userId);
  if (!user) return { allowed: false, user: null };
  syncUserMonth(user);
  if (user.plan === 'pro') return { allowed: true, user: toPublicUser(user) };
  return {
    allowed: user.generationsThisMonth < FREE_GENERATION_LIMIT,
    user: toPublicUser(user),
  };
}

export function recordUserGeneration(userId: string): UserProfile | null {
  const user = storeCache.users.find((u) => u.id === userId);
  if (!user) return null;
  syncUserMonth(user);
  user.generationsThisMonth += 1;
  persistStore();
  return toPublicUser(user);
}

export function canUserScanJob(userId: string): { allowed: boolean; user: UserProfile | null } {
  const user = storeCache.users.find((u) => u.id === userId);
  if (!user) return { allowed: false, user: null };
  syncUserMonth(user);
  if (user.plan === 'pro') return { allowed: true, user: toPublicUser(user) };
  return {
    allowed: user.jobScansThisMonth < FREE_JOB_SCAN_LIMIT,
    user: toPublicUser(user),
  };
}

export function recordUserJobScan(userId: string): UserProfile | null {
  const user = storeCache.users.find((u) => u.id === userId);
  if (!user) return null;
  syncUserMonth(user);
  user.jobScansThisMonth += 1;
  persistStore();
  return toPublicUser(user);
}

export function upgradeUserToPro(
  userId: string,
  stripeCustomerId?: string,
  stripeSubscriptionId?: string,
): UserProfile | null {
  const user = storeCache.users.find((u) => u.id === userId);
  if (!user) return null;
  user.plan = 'pro';
  if (stripeCustomerId) user.stripeCustomerId = stripeCustomerId;
  if (stripeSubscriptionId) user.stripeSubscriptionId = stripeSubscriptionId;
  persistStore();
  return toPublicUser(user);
}

export function getGuestQuota(guestKey: string): {
  generationsRemaining: number;
  jobScansRemaining: number;
} {
  const month = currentMonthKey();
  const usage = storeCache.guestUsage[guestKey];
  if (!usage || usage.monthKey !== month) {
    return {
      generationsRemaining: FREE_GENERATION_LIMIT,
      jobScansRemaining: FREE_JOB_SCAN_LIMIT,
    };
  }
  return {
    generationsRemaining: Math.max(0, FREE_GENERATION_LIMIT - usage.generations),
    jobScansRemaining: Math.max(0, FREE_JOB_SCAN_LIMIT - usage.jobScans),
  };
}

export function recordGuestGeneration(guestKey: string): void {
  const month = currentMonthKey();
  const usage = storeCache.guestUsage[guestKey];
  if (!usage || usage.monthKey !== month) {
    storeCache.guestUsage[guestKey] = { monthKey: month, generations: 1, jobScans: 0 };
  } else {
    usage.generations += 1;
  }
  persistStore();
}

export function recordGuestJobScan(guestKey: string): void {
  const month = currentMonthKey();
  const usage = storeCache.guestUsage[guestKey];
  if (!usage || usage.monthKey !== month) {
    storeCache.guestUsage[guestKey] = { monthKey: month, generations: 0, jobScans: 1 };
  } else {
    usage.jobScans += 1;
  }
  persistStore();
}

export function listResumesForUser(userId: string): SavedResumeRecord[] {
  return storeCache.resumes
    .filter((r) => r.userId === userId)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function getResumeForUser(userId: string, resumeId: string): SavedResumeRecord | null {
  return storeCache.resumes.find((r) => r.id === resumeId && r.userId === userId) ?? null;
}

export function upsertResumeForUser(
  userId: string,
  payload: {
    id?: string;
    title?: string;
    input: ResumeInput;
    improved: ImprovedResume | null;
    lastJobMatch?: JobMatchResult | null;
  },
): SavedResumeRecord {
  const now = new Date().toISOString();
  const defaultTitle =
    payload.title?.trim() ||
    `${payload.input.targetJobTitle || 'Untitled Role'} — ${payload.input.fullName || 'Resume'}`;

  if (payload.id) {
    const existing = storeCache.resumes.find((r) => r.id === payload.id && r.userId === userId);
    if (existing) {
      existing.title = defaultTitle.slice(0, 120);
      existing.input = payload.input;
      existing.improved = payload.improved;
      if (payload.lastJobMatch !== undefined) {
        existing.lastJobMatch = payload.lastJobMatch;
      }
      existing.updatedAt = now;
      persistStore();
      return existing;
    }
  }

  const created: SavedResumeRecord = {
    id: crypto.randomUUID(),
    userId,
    title: defaultTitle.slice(0, 120),
    input: payload.input,
    improved: payload.improved,
    lastJobMatch: payload.lastJobMatch ?? null,
    createdAt: now,
    updatedAt: now,
  };
  storeCache.resumes.push(created);
  persistStore();
  return created;
}

export function deleteResumeForUser(userId: string, resumeId: string): boolean {
  const idx = storeCache.resumes.findIndex((r) => r.id === resumeId && r.userId === userId);
  if (idx === -1) return false;
  storeCache.resumes.splice(idx, 1);
  persistStore();
  return true;
}

export function createPasswordResetToken(email: string): { token: string; userId: string } | null {
  const cleanEmail = normalizeEmail(email);
  const user = storeCache.users.find((u) => u.email === cleanEmail);
  if (!user) return null;

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const now = Date.now();

  storeCache.passwordResets = storeCache.passwordResets.filter(
    (item) => item.expiresAt > now && item.userId !== user.id,
  );
  storeCache.passwordResets.push({
    userId: user.id,
    tokenHash,
    expiresAt: now + 1000 * 60 * 30,
  });
  persistStore();
  return { token: rawToken, userId: user.id };
}

export function consumePasswordResetToken(rawToken: string, newPassword: string): boolean {
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const now = Date.now();
  const idx = storeCache.passwordResets.findIndex(
    (item) => item.tokenHash === tokenHash && item.expiresAt > now,
  );
  if (idx === -1) return false;

  const entry = storeCache.passwordResets[idx];
  const user = storeCache.users.find((u) => u.id === entry.userId);
  if (!user) return false;

  const newSalt = crypto.randomBytes(16).toString('hex');
  user.salt = newSalt;
  user.passwordHash = hashPassword(newPassword, newSalt);
  storeCache.passwordResets.splice(idx, 1);
  persistStore();
  return true;
}

export function trackAnalyticsEvent(
  event: 'visits' | 'signups' | 'generations' | 'jobScans' | 'upgrades',
): void {
  storeCache.analytics[event] = (storeCache.analytics[event] || 0) + 1;
  persistStore();
}

export function getAnalyticsSummary(): AnalyticsSummary {
  return { ...storeCache.analytics };
}

export function deleteUserAccount(userId: string): boolean {
  const userIdx = storeCache.users.findIndex((u) => u.id === userId);
  if (userIdx === -1) return false;
  storeCache.users.splice(userIdx, 1);
  storeCache.resumes = storeCache.resumes.filter((r) => r.userId !== userId);
  persistStore();
  return true;
}


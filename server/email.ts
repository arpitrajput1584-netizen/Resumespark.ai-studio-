interface SendEmailResult {
  sent: boolean;
  configured: boolean;
  error?: string;
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim());
}

async function sendViaResend(to: string, subject: string, text: string): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, configured: false };
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim() || 'ResumeSpark <onboarding@resend.dev>';

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: [to], subject, text }),
    });

    if (!res.ok) {
      const body = await res.text();
      return { sent: false, configured: true, error: `Email service error (${res.status}): ${body}` };
    }
    return { sent: true, configured: true };
  } catch (err) {
    return {
      sent: false,
      configured: true,
      error: err instanceof Error ? err.message : 'Network error sending email',
    };
  }
}

export async function sendWelcomeEmail(to: string, name: string): Promise<SendEmailResult> {
  const subject = 'Welcome to ResumeSpark';
  const text = [
    `Hi ${name},`,
    '',
    'Welcome to ResumeSpark! Your account is ready.',
    'You can now save your resumes, edit any section anytime, and track your monthly plan.',
    '',
    'Best,',
    'The ResumeSpark Team',
  ].join('\n');
  return sendViaResend(to, subject, text);
}

export async function sendPasswordResetEmail(
  to: string,
  resetUrl: string,
): Promise<SendEmailResult> {
  const subject = 'Reset your ResumeSpark password';
  const text = [
    'We received a request to reset your ResumeSpark password.',
    '',
    `Open this link within 30 minutes to choose a new password:`,
    resetUrl,
    '',
    'If you did not request a password reset, you can safely ignore this email.',
  ].join('\n');
  return sendViaResend(to, subject, text);
}

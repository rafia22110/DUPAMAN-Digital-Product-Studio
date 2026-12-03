import { hasTransactionalEmail, serverEnv } from './env';
import { escapeHtml } from './http';

interface MailInput {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
}

export async function sendMail(input: MailInput): Promise<void> {
  if (!hasTransactionalEmail()) {
    throw new Error('EMAIL_NOT_CONFIGURED');
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${serverEnv.resendApiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      from: serverEnv.enquiryFromEmail,
      to: [input.to],
      subject: input.subject.replace(/[\r\n]+/g, ' ').slice(0, 240),
      text: input.text,
      html: input.html,
      reply_to: input.replyTo,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`EMAIL_DELIVERY_FAILED:${response.status}:${detail.slice(0, 200)}`);
  }
}

export async function sendMagicLink(email: string, link: string): Promise<void> {
  await sendMail({
    to: email,
    subject: 'Your DUPAMAN secure sign-in link',
    text: `Open this link to access your DUPAMAN template library. It expires in 15 minutes and can be used once.\n\n${link}\n\nIf you did not request this, you can ignore this email.`,
    html: `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#102820"><h2>Your DUPAMAN sign-in link</h2><p>This secure link expires in 15 minutes and can be used once.</p><p><a href="${escapeHtml(link)}" style="display:inline-block;padding:12px 18px;background:#183b30;color:#fff;text-decoration:none">Open the template library</a></p><p>If you did not request this, you can ignore this email.</p></div>`,
  });
}

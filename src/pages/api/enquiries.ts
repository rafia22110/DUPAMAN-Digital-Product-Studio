import type { APIRoute } from 'astro';
import { db } from '../../lib/db';
import { hasTransactionalEmail, serverEnv } from '../../lib/env';
import {
  errorResponse,
  html,
  json,
  methodNotAllowed,
  readBody,
  sameOrigin,
  wantsHtml,
} from '../../lib/http';
import { escapeHtml } from '../../lib/http';
import { sendMail } from '../../lib/mailer';
import { enforceRateLimit } from '../../lib/auth';
import { clientKey } from '../../lib/http';
import { validateEnquiry } from '../../lib/validation';

export const prerender = false;

const successMessage =
  'Thank you — your project brief has been received. DUPAMAN will reply within two business days.';

function successPage(): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Enquiry received — DUPAMAN</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#102820;color:#f1eadb;font:16px/1.7 Arial,sans-serif}.card{max-width:620px;padding:48px;margin:24px;border:1px solid #bd965b;background:#183b30}a{color:#e4c98e}</style></head><body><main class="card"><h1>Thank you.</h1><p>${successMessage}</p><p><a href="/#contact">Return to DUPAMAN</a></p></main></body></html>`;
}

export const POST: APIRoute = async ({ request }) => {
  if (!sameOrigin(request))
    return json({ error: 'Cross-origin submissions are not allowed.' }, { status: 403 });

  try {
    const body = await readBody(request);
    const result = validateEnquiry(body);

    if (!result.ok) {
      if (wantsHtml(request)) {
        return html(
          `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Check your enquiry</title></head><body><main><h1>Please check the form</h1><p>${Object.values(result.errors).map(escapeHtml).join(' ')}</p><p><a href="/#contact">Return to the form</a></p></main></body></html>`,
          { status: 400 },
        );
      }
      return json(
        { error: 'Please check the highlighted fields.', fields: result.errors },
        { status: 400 },
      );
    }

    const { data } = result;

    // Bots receive a successful response but nothing is persisted.
    if (data.website) {
      return wantsHtml(request) ? html(successPage()) : json({ ok: true, message: successMessage });
    }

    await enforceRateLimit('enquiry', clientKey(request), 5, 15 * 60);

    const id = crypto.randomUUID();
    await (await db())`
      INSERT INTO enquiries (
        id, name, email, company, interest, budget, timeline, message, consent
      ) VALUES (
        ${id}, ${data.name}, ${data.email}, ${data.company || null}, ${data.interest},
        ${data.budget || null}, ${data.timeline || null}, ${data.message}, ${data.consent}
      )
    `;

    let notificationStatus = 'not_configured';
    if (hasTransactionalEmail() && serverEnv.enquiryToEmail) {
      try {
        await sendMail({
          to: serverEnv.enquiryToEmail,
          replyTo: data.email,
          subject: `DUPAMAN enquiry — ${data.interest} — ${data.name}`,
          text: [
            `Name: ${data.name}`,
            `Email: ${data.email}`,
            `Company: ${data.company || 'Not supplied'}`,
            `Direction: ${data.interest}`,
            `Budget: ${data.budget || 'Not supplied'}`,
            `Timeline: ${data.timeline || 'Not supplied'}`,
            '',
            data.message,
          ].join('\n'),
        });
        notificationStatus = 'sent';
      } catch (error) {
        console.error('Enquiry notification failed', error);
        notificationStatus = 'failed';
      }
    }

    await (await db())`UPDATE enquiries SET notification_status = ${notificationStatus} WHERE id = ${id}`;

    return wantsHtml(request)
      ? html(successPage(), { status: 201 })
      : json({ ok: true, message: successMessage }, { status: 201 });
  } catch (error) {
    if (wantsHtml(request)) {
      const rateLimited = error instanceof Error && error.name === 'RateLimitError';
      const status = rateLimited
        ? 429
        : error instanceof Error && error.name === 'ConfigurationError'
          ? 503
          : 500;
      return html(
        `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Enquiry unavailable — DUPAMAN</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#102820;color:#f1eadb;font:16px/1.7 Arial,sans-serif}.card{max-width:620px;padding:48px;margin:24px;border:1px solid #bd965b;background:#183b30}a{color:#e4c98e}</style></head><body><main class="card"><h1>${rateLimited ? 'Please wait a moment.' : 'The form is temporarily unavailable.'}</h1><p>${rateLimited ? 'Too many enquiries were sent from this connection. Please try again later.' : 'Your brief was not stored. Please email DUPAMAN directly so your idea is not lost.'}</p><p><a href="mailto:rafiargsnti221169@gmail.com?subject=DUPAMAN%20project%20enquiry">Email DUPAMAN</a> · <a href="/#contact">Return to the form</a></p></main></body></html>`,
        { status },
      );
    }
    return errorResponse(error);
  }
};

export const ALL: APIRoute = () => methodNotAllowed(['POST']);

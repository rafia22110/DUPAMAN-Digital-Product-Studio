import type { APIRoute } from 'astro';
import { enforceRateLimit, getSessionUser } from '../../lib/auth';
import { db } from '../../lib/db';
import { hasTransactionalEmail, serverEnv } from '../../lib/env';
import {
  clientKey,
  errorResponse,
  escapeHtml,
  html,
  json,
  methodNotAllowed,
  readBody,
  sameOrigin,
  wantsHtml,
} from '../../lib/http';
import { sendMail } from '../../lib/mailer';
import {
  createWorkOrderReference,
  estimateWorkOrder,
  formatEstimate,
  validateWorkOrder,
} from '../../lib/work-orders';

export const prerender = false;

const successMessage =
  'Your work order is registered. DUPAMAN will review the scope and reply personally.';

function successPage(reference: string, estimate: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Work order received — DUPAMAN</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#102820;color:#f1eadb;font:16px/1.7 Arial,sans-serif}.card{max-width:650px;padding:48px;margin:24px;border:1px solid #bd965b;background:#183b30}code{color:#e4c98e;font-size:20px}a{color:#e4c98e}</style></head><body><main class="card"><p>WORK ORDER REGISTERED</p><h1>Thank you.</h1><p>${successMessage}</p><p>Reference: <code>${escapeHtml(reference)}</code><br>Indicative planning range: <strong>${escapeHtml(estimate)}</strong></p><p>This is not a binding quote. A fixed proposal follows a scope workshop.</p><p><a href="/account">View client access</a> · <a href="/">Return to DUPAMAN</a></p></main></body></html>`;
}

function validationPage(errors: Record<string, string>): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Check your work order — DUPAMAN</title></head><body><main><h1>Please check the work order</h1><p>${Object.values(errors).map(escapeHtml).join(' ')}</p><p><a href="/quote/">Return to the work order</a></p></main></body></html>`;
}

export const POST: APIRoute = async ({ request, cookies }) => {
  if (!sameOrigin(request)) {
    return json({ error: 'Cross-origin submissions are not allowed.' }, { status: 403 });
  }

  try {
    const body = await readBody(request, 30_000);
    const result = validateWorkOrder(body);

    if (!result.ok) {
      return wantsHtml(request)
        ? html(validationPage(result.errors), { status: 400 })
        : json(
            { error: 'Please check the highlighted fields.', fields: result.errors },
            { status: 400 },
          );
    }

    const { data } = result;
    if (data.website) {
      return wantsHtml(request)
        ? html(successPage('DP-RECEIVED', 'Scope review required'))
        : json({ ok: true, message: successMessage });
    }

    await enforceRateLimit('work-order', `${data.email}:${clientKey(request)}`, 3, 60 * 60);

    const reference = createWorkOrderReference();
    const estimate = estimateWorkOrder(data);
    const sessionUser = await getSessionUser(cookies);

    await (await db())`
      INSERT INTO work_orders (
        id, reference, contact_name, contact_email, company, user_email,
        project_type, budget, timeline, scope, goals, consent,
        estimate_min, estimate_max, currency
      ) VALUES (
        ${crypto.randomUUID()}, ${reference}, ${data.name}, ${data.email},
        ${data.company || null}, ${sessionUser?.email || null}, ${data.projectType},
        ${data.budget}, ${data.timeline}, ${data.scope}, ${data.goals}, ${data.consent},
        ${estimate.minimum}, ${estimate.maximum}, ${estimate.currency}
      )
    `;

    let notificationStatus = 'not_configured';
    if (hasTransactionalEmail() && serverEnv.enquiryToEmail) {
      try {
        await sendMail({
          to: serverEnv.enquiryToEmail,
          replyTo: data.email,
          subject: `DUPAMAN work order ${reference} — ${data.projectType}`,
          text: [
            `Reference: ${reference}`,
            `Planning range: ${formatEstimate(estimate)} USD`,
            `Name: ${data.name}`,
            `Email: ${data.email}`,
            `Company: ${data.company || 'Not supplied'}`,
            `Project: ${data.projectType}`,
            `Budget: ${data.budget}`,
            `Timeline: ${data.timeline}`,
            '',
            'Desired outcomes:',
            data.goals,
            '',
            'Scope:',
            data.scope,
          ].join('\n'),
        });
        notificationStatus = 'sent';
      } catch (error) {
        console.error('Work-order notification failed', error);
        notificationStatus = 'failed';
      }
    }

    await (await db())`
      UPDATE work_orders SET notification_status = ${notificationStatus}
      WHERE reference = ${reference}
    `;

    return wantsHtml(request)
      ? html(successPage(reference, formatEstimate(estimate)), { status: 201 })
      : json(
          {
            ok: true,
            message: successMessage,
            reference,
            estimate: {
              ...estimate,
              formatted: formatEstimate(estimate),
            },
          },
          { status: 201 },
        );
  } catch (error) {
    if (wantsHtml(request)) {
      const rateLimited = error instanceof Error && error.name === 'RateLimitError';
      const status = rateLimited
        ? 429
        : error instanceof Error && error.name === 'ConfigurationError'
          ? 503
          : 500;
      return html(
        `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Work order unavailable — DUPAMAN</title></head><body><main><h1>${rateLimited ? 'Please wait a moment.' : 'The work order is temporarily unavailable.'}</h1><p>${rateLimited ? 'Too many work orders were sent from this connection. Please try again later.' : 'Your work order was not stored. Please email the brief directly so it is not lost.'}</p><p><a href="mailto:rafiargsnti221169@gmail.com?subject=DUPAMAN%20project%20work%20order">Email DUPAMAN</a> · <a href="/quote/">Return to the work order</a></p></main></body></html>`,
        { status },
      );
    }
    return errorResponse(error);
  }
};

export const ALL: APIRoute = () => methodNotAllowed(['POST']);

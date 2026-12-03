import type { APIRoute } from 'astro';
import { createMagicLink, enforceRateLimit } from '../../../lib/auth';
import { hasDatabase, hasTransactionalEmail } from '../../../lib/env';
import {
  clientKey,
  errorResponse,
  json,
  methodNotAllowed,
  readBody,
  redirect,
  sameOrigin,
  wantsHtml,
} from '../../../lib/http';
import { sendMagicLink } from '../../../lib/mailer';
import { validateEmailAddress } from '../../../lib/validation';

export const prerender = false;

const message = 'If this address can receive email, a secure sign-in link is on its way.';

export const POST: APIRoute = async ({ request }) => {
  if (!sameOrigin(request))
    return json({ error: 'Cross-origin requests are not allowed.' }, { status: 403 });

  try {
    const body = (await readBody(request, 4_000)) as Record<string, unknown>;
    const email = validateEmailAddress(body?.email);
    if (!email) {
      return wantsHtml(request)
        ? redirect('/login?error=email')
        : json({ error: 'Enter a valid email address.' }, { status: 400 });
    }

    if (!hasDatabase()) {
      return wantsHtml(request)
        ? redirect('/login?error=config')
        : json(
            { error: 'Accounts are not configured yet. Please use the enquiry form instead.' },
            { status: 503 },
          );
    }

    await enforceRateLimit('magic-link', `${email}:${clientKey(request)}`, 3, 15 * 60);
    const token = await createMagicLink(email);
    const link = new URL('/api/auth/verify', request.url);
    link.searchParams.set('token', token);

    if (!hasTransactionalEmail()) {
      if (import.meta.env.DEV) {
        return json({ ok: true, message, debugLink: link.toString() });
      }
      return wantsHtml(request)
        ? redirect('/login?error=delivery')
        : json(
            { error: 'Email delivery is not configured yet. Please contact DUPAMAN directly.' },
            { status: 503 },
          );
    }

    await sendMagicLink(email, link.toString());
    return wantsHtml(request) ? redirect('/login?sent=1') : json({ ok: true, message });
  } catch (error) {
    if (wantsHtml(request)) {
      const reason =
        error instanceof Error && error.name === 'RateLimitError' ? 'rate' : 'delivery';
      return redirect(`/login?error=${reason}`);
    }
    return errorResponse(error);
  }
};

export const ALL: APIRoute = () => methodNotAllowed(['POST']);

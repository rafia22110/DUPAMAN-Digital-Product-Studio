import type { APIRoute } from 'astro';
import { revokeSession } from '../../../lib/auth';
import {
  errorResponse,
  json,
  methodNotAllowed,
  redirect,
  sameOrigin,
  wantsHtml,
} from '../../../lib/http';

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies }) => {
  if (!sameOrigin(request))
    return json({ error: 'Cross-origin requests are not allowed.' }, { status: 403 });

  try {
    await revokeSession(cookies);
    if (wantsHtml(request)) return redirect('/login?signed-out=1');
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
};

export const ALL: APIRoute = () => methodNotAllowed(['POST']);

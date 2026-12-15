import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { deliverContact } from '../../lib/contact-delivery';
import { clientKey, json, methodNotAllowed, readBody } from '../../lib/http';

export const prerender = false;
export const POST: APIRoute = async ({ request }) => {
  if (request.headers.get('origin') !== new URL(request.url).origin)
    return json({ ok: false }, { status: 403 });
  if (!request.headers.get('content-type')?.startsWith('application/json'))
    return json({ ok: false }, { status: 415 });
  let input: unknown;
  try {
    input = await readBody(request, 48000);
  } catch (error) {
    return json(
      { ok: false },
      { status: error instanceof Error && error.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400 },
    );
  }
  try {
    const status = await deliverContact(input, clientKey(request), env);
    return json({ ok: status === 200 }, { status });
  } catch (error) {
    console.error('Contact delivery failed', error instanceof Error ? error.name : 'Error');
    return json({ ok: false }, { status: 502 });
  }
};
export const ALL: APIRoute = () => methodNotAllowed(['POST']);

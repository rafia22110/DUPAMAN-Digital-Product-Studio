import type { APIRoute } from 'astro';
import { consumeMagicLink, setSessionCookie } from '../../../lib/auth';
import { redirect } from '../../../lib/http';

export const prerender = false;

export const GET: APIRoute = async ({ request, cookies }) => {
  const token = new URL(request.url).searchParams.get('token') || '';

  try {
    const { sessionToken } = await consumeMagicLink(token);
    setSessionCookie(cookies, sessionToken);
    return redirect('/account');
  } catch {
    return redirect('/login?error=expired');
  }
};

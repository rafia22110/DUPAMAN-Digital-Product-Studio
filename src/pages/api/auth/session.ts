import type { APIRoute } from 'astro';
import { getSessionUser } from '../../../lib/auth';
import { errorResponse, json, methodNotAllowed } from '../../../lib/http';

export const prerender = false;

export const GET: APIRoute = async ({ cookies }) => {
  try {
    const user = await getSessionUser(cookies);
    return json({ authenticated: Boolean(user), email: user?.email ?? null });
  } catch (error) {
    return errorResponse(error);
  }
};

export const ALL: APIRoute = () => methodNotAllowed(['GET']);

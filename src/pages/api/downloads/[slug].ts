import type { APIRoute } from 'astro';
import { getDownload } from '../../../data/downloads';
import { getSessionUser, recordDownload } from '../../../lib/auth';
import { errorResponse, json, methodNotAllowed, redirect } from '../../../lib/http';

export const prerender = false;

export const GET: APIRoute = async ({ params, cookies, request }) => {
  const resource = getDownload(params.slug || '');
  if (!resource) return json({ error: 'Download not found.' }, { status: 404 });

  try {
    const user = await getSessionUser(cookies);
    if (!user) {
      if (request.headers.get('accept')?.includes('text/html')) {
        return redirect('/login?reason=download');
      }
      return json({ error: 'Sign in to download this resource.' }, { status: 401 });
    }

    await recordDownload(user.email, resource.slug);

    return new Response(resource.content, {
      status: 200,
      headers: {
        'content-type': resource.contentType,
        'content-disposition': `attachment; filename="${resource.filename}"`,
        'content-length': String(new TextEncoder().encode(resource.content).byteLength),
        'cache-control': 'private, no-store',
        'x-content-type-options': 'nosniff',
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
};

export const ALL: APIRoute = () => methodNotAllowed(['GET']);

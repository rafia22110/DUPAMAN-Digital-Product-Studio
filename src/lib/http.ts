const encoder = new TextEncoder();

export function json(data: unknown, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers);
  headers.set('content-type', 'application/json; charset=utf-8');
  headers.set('cache-control', 'no-store');
  return new Response(JSON.stringify(data), { ...init, headers });
}

export function html(markup: string, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers);
  headers.set('content-type', 'text/html; charset=utf-8');
  headers.set('cache-control', 'no-store');
  return new Response(markup, { ...init, headers });
}

export function redirect(location: string, status = 303): Response {
  return new Response(null, { status, headers: { location, 'cache-control': 'no-store' } });
}

export function methodNotAllowed(allowed: string[]): Response {
  return json(
    { error: 'Method not allowed.' },
    { status: 405, headers: { allow: allowed.join(', ') } },
  );
}

export function wantsHtml(request: Request): boolean {
  return request.headers.get('accept')?.includes('text/html') ?? false;
}

export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;

  try {
    const expected = new URL(request.url);
    const actual = new URL(origin);
    const forwardedHost = request.headers.get('x-forwarded-host');
    const host = forwardedHost || request.headers.get('host') || expected.host;
    return actual.host === host && (actual.protocol === 'https:' || actual.protocol === 'http:');
  } catch {
    return false;
  }
}

export async function readBody(request: Request, maxBytes = 24_000): Promise<unknown> {
  const length = Number(request.headers.get('content-length') || 0);
  if (length > maxBytes) throw new Error('PAYLOAD_TOO_LARGE');

  const text = await request.text();
  if (encoder.encode(text).byteLength > maxBytes) throw new Error('PAYLOAD_TOO_LARGE');

  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      return JSON.parse(text);
    } catch {
      throw new Error('INVALID_JSON');
    }
  }

  if (
    contentType.includes('application/x-www-form-urlencoded') ||
    contentType.includes('multipart/form-data')
  ) {
    const form = await request.formData();
    return Object.fromEntries(form.entries());
  }

  throw new Error('UNSUPPORTED_MEDIA_TYPE');
}

export function clientKey(request: Request): string {
  // Cloudflare exposes the visitor address in CF-Connecting-IP. Keep the
  // forwarded headers for local Node previews and other trusted proxies.
  return (
    request.headers.get('cf-connecting-ip')?.trim() ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip')?.trim() ||
    'local'
  );
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>'"]/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;',
    };
    return entities[character];
  });
}

export function errorResponse(error: unknown): Response {
  if (error instanceof Error) {
    if (error.message === 'PAYLOAD_TOO_LARGE') {
      return json({ error: 'The submission is too large.' }, { status: 413 });
    }
    if (error.message === 'INVALID_JSON') {
      return json({ error: 'The request body is not valid JSON.' }, { status: 400 });
    }
    if (error.message === 'UNSUPPORTED_MEDIA_TYPE') {
      return json({ error: 'Use JSON or a standard HTML form.' }, { status: 415 });
    }
    if (error.name === 'ConfigurationError') {
      return json({ error: error.message }, { status: 503 });
    }
    if (error.name === 'RateLimitError') {
      return json({ error: error.message }, { status: 429 });
    }
    if (error.name === 'AuthFlowError') {
      return json({ error: error.message }, { status: 401 });
    }
    if (error.message === 'EMAIL_NOT_CONFIGURED') {
      return json({ error: 'Email delivery is not configured yet.' }, { status: 503 });
    }
  }

  console.error('Unexpected API error', error);
  return json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
}

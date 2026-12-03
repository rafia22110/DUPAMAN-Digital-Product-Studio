import type { AstroCookies } from 'astro';
import { db } from './db';
import { randomToken, rateLimitKey, sha256 } from './crypto';

const SESSION_DAYS = 30;
const MAGIC_LINK_MINUTES = 15;

export const sessionCookieName = import.meta.env.PROD
  ? '__Host-dupaman_session'
  : 'dupaman_session';

export class AuthFlowError extends Error {
  constructor(message = 'This sign-in link is invalid or has expired.') {
    super(message);
    this.name = 'AuthFlowError';
  }
}

export class RateLimitError extends Error {
  constructor(message = 'Too many attempts. Please wait and try again.') {
    super(message);
    this.name = 'RateLimitError';
  }
}

export interface SessionUser {
  email: string;
}

export async function enforceRateLimit(
  scope: string,
  identity: string,
  limit: number,
  windowSeconds: number,
): Promise<void> {
  const key = await rateLimitKey(scope, identity);
  const windowStart = new Date(
    Math.floor(Date.now() / (windowSeconds * 1000)) * windowSeconds * 1000,
  ).toISOString();

  const rows = await (await db())`
    INSERT INTO rate_limits (key, window_start, count)
    VALUES (${key}, ${windowStart}, 1)
    ON CONFLICT (key, window_start)
    DO UPDATE SET count = rate_limits.count + 1
    RETURNING count
  `;

  if ((rows[0]?.count ?? 0) > limit) throw new RateLimitError();

  if (Math.random() < 0.02) {
    await (await db())`DELETE FROM rate_limits WHERE window_start < now() - interval '2 days'`;
  }
}

export async function createMagicLink(email: string): Promise<string> {
  const token = randomToken();
  const tokenHash = await sha256(token);
  const id = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + MAGIC_LINK_MINUTES * 60 * 1000).toISOString();

  await (await db())`
    INSERT INTO magic_links (id, email, token_hash, expires_at)
    VALUES (${id}, ${email}, ${tokenHash}, ${expiresAt})
  `;

  return token;
}

export async function consumeMagicLink(
  token: string,
): Promise<{ email: string; sessionToken: string }> {
  if (!token || token.length > 256) throw new AuthFlowError();

  const tokenHash = await sha256(token);
  const sessionToken = randomToken();
  const sessionHash = await sha256(sessionToken);
  const sessionId = crypto.randomUUID();
  const sessionExpiry = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();

  return (await db()).begin(async (transaction) => {
    // A single atomic UPDATE consumes the link exactly once on both
    // PostgreSQL and MotherDuck, which has no row-level SELECT locking.
    const links = await transaction<{ email: string }[]>`
      UPDATE magic_links
      SET used_at = now()
      WHERE token_hash = ${tokenHash}
        AND used_at IS NULL
        AND expires_at > now()
      RETURNING email
    `;

    const link = links[0];
    if (!link) throw new AuthFlowError();

    await transaction`
      INSERT INTO users (email, last_login_at)
      VALUES (${link.email}, now())
      ON CONFLICT (email) DO UPDATE SET last_login_at = now()
    `;
    await transaction`
      INSERT INTO sessions (id, user_email, token_hash, expires_at)
      VALUES (${sessionId}, ${link.email}, ${sessionHash}, ${sessionExpiry})
    `;

    return { email: link.email, sessionToken };
  });
}

export function setSessionCookie(cookies: AstroCookies, token: string): void {
  cookies.set(sessionCookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: import.meta.env.PROD,
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export function clearSessionCookie(cookies: AstroCookies): void {
  cookies.delete(sessionCookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: import.meta.env.PROD,
    path: '/',
  });
}

export async function getSessionUser(cookies: AstroCookies): Promise<SessionUser | null> {
  const token = cookies.get(sessionCookieName)?.value;
  if (!token) return null;

  const tokenHash = await sha256(token);
  const rows = await (await db())`
    SELECT user_email FROM sessions
    WHERE token_hash = ${tokenHash} AND expires_at > now()
    LIMIT 1
  `;
  const session = rows[0];
  if (!session) return null;

  return { email: String(session.user_email) };
}

export async function revokeSession(cookies: AstroCookies): Promise<void> {
  const token = cookies.get(sessionCookieName)?.value;
  if (token) {
    const tokenHash = await sha256(token);
    await (await db())`DELETE FROM sessions WHERE token_hash = ${tokenHash}`;
  }
  clearSessionCookie(cookies);
}

export async function recordDownload(email: string, slug: string): Promise<void> {
  await (await db())`
    INSERT INTO download_events (id, user_email, resource_slug)
    VALUES (${crypto.randomUUID()}, ${email}, ${slug})
  `;
}

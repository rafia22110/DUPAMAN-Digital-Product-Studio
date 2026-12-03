import { ConfigurationError, serverEnv } from './env';

const encoder = new TextEncoder();

function base64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/g, '');
}

export function randomToken(bytes = 32): string {
  const value = new Uint8Array(bytes);
  crypto.getRandomValues(value);
  return base64Url(value);
}

export async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(value));
  return base64Url(new Uint8Array(digest));
}

export function rateLimitKey(scope: string, identity: string): Promise<string> {
  if (!serverEnv.rateLimitSalt) {
    throw new ConfigurationError('RATE_LIMIT_SALT must be configured in production.');
  }
  return sha256(`${scope}:${identity}:${serverEnv.rateLimitSalt}`);
}

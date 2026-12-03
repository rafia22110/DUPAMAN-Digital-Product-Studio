export type DatabaseProvider = 'postgres' | 'motherduck';

export type DatabaseConfig =
  | {
      provider: 'postgres';
      connectionString: string;
    }
  | {
      provider: 'motherduck';
      host: string;
      port: number;
      database: string;
      user: string;
      token: string;
      ssl: 'verify-full' | 'require';
    };

export type DatabaseResolution =
  | { configured: true; provider: DatabaseProvider; config: DatabaseConfig }
  | { configured: false; provider: DatabaseProvider; reason: string };

type Env = Record<string, string | undefined>;

const DEFAULT_MOTHERDUCK_DATABASE = 'דופמין';
const DEFAULT_MOTHERDUCK_HOST = 'pg.us-east-1-aws.motherduck.com';

function clean(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function decode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function isDuckDbUrl(value: string | undefined): boolean {
  return /^(?:duckdb:\/\/|md:)/i.test(value?.trim() || '');
}

/**
 * Accepts the SQLAlchemy-style URI the studio uses (`duckdb:///md:דופמין`),
 * the native MotherDuck form (`md:דופמין`), or a plain database name.
 */
export function motherDuckDatabaseName(value: string | undefined): string | undefined {
  const raw = clean(value);
  if (!raw) return undefined;

  let name = raw;
  const duckDbMatch = raw.match(/^duckdb:\/\/\/md:(.*)$/i);
  const nativeMatch = raw.match(/^md:(.*)$/i);
  if (duckDbMatch) name = duckDbMatch[1];
  else if (nativeMatch) name = nativeMatch[1];

  name = name.split('?')[0].split('#')[0];
  name = decode(name).replace(/^md:/i, '').trim();
  return name || undefined;
}

/**
 * MotherDuck access tokens are JWTs whose `mdRegion` claim identifies the
 * organization's cloud region (for example `aws-eu-central-1`). Using it
 * avoids asking the site owner to look up a regional Postgres hostname.
 */
export function motherDuckHostFromToken(token: string): string | undefined {
  const parts = token.split('.');
  if (parts.length < 2) return undefined;

  try {
    const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as Record<
      string,
      unknown
    >;
    const regionClaim = typeof claims.mdRegion === 'string' ? claims.mdRegion : undefined;
    if (!regionClaim) return undefined;

    const aws = regionClaim.match(/^aws-(.+)$/i);
    if (aws) return `pg.${aws[1]}-aws.motherduck.com`;

    const azure = regionClaim.match(/^azure-(.+)$/i);
    if (azure) return `pg.${azure[1]}-azure.motherduck.com`;
  } catch {
    return undefined;
  }

  return undefined;
}

export function resolveDatabase(env: Env = process.env): DatabaseResolution {
  const databaseUrl = clean(env.DATABASE_URL);
  const token = clean(env.MOTHERDUCK_TOKEN) || clean(env.motherduck_token);
  const explicitProvider = clean(env.DATABASE_PROVIDER)?.toLowerCase();
  const duckUrl = isDuckDbUrl(databaseUrl);

  const provider: DatabaseProvider =
    explicitProvider === 'motherduck' || explicitProvider === 'postgres'
      ? explicitProvider
      : duckUrl || (!databaseUrl && token)
        ? 'motherduck'
        : 'postgres';

  if (provider === 'motherduck') {
    if (!token) {
      return {
        configured: false,
        provider,
        reason:
          'MotherDuck is selected but MOTHERDUCK_TOKEN is not configured. Add the token as a server-only environment variable.',
      };
    }

    const database =
      motherDuckDatabaseName(env.MOTHERDUCK_DATABASE) ||
      motherDuckDatabaseName(databaseUrl) ||
      DEFAULT_MOTHERDUCK_DATABASE;

    const port = Number.parseInt(clean(env.MOTHERDUCK_PORT) || '5432', 10);
    const ssl = clean(env.MOTHERDUCK_SSL_MODE) === 'require' ? 'require' : 'verify-full';

    return {
      configured: true,
      provider,
      config: {
        provider,
        host:
          clean(env.MOTHERDUCK_HOST) || motherDuckHostFromToken(token) || DEFAULT_MOTHERDUCK_HOST,
        port: Number.isFinite(port) ? port : 5432,
        database,
        user: clean(env.MOTHERDUCK_USER) || 'postgres',
        token,
        ssl,
      },
    };
  }

  if (!databaseUrl || duckUrl) {
    return {
      configured: false,
      provider,
      reason:
        'PostgreSQL is selected but DATABASE_URL is not a PostgreSQL connection string. Use a postgres:// URL or configure MotherDuck.',
    };
  }

  return {
    configured: true,
    provider,
    config: { provider, connectionString: databaseUrl },
  };
}

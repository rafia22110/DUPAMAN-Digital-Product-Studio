import { resolveDatabase, type DatabaseConfig, type DatabaseProvider } from './database-config';

export class ConfigurationError extends Error {
  constructor(message = 'This service is not configured yet.') {
    super(message);
    this.name = 'ConfigurationError';
  }
}

const database = resolveDatabase();
const motherduckToken =
  process.env.MOTHERDUCK_TOKEN?.trim() || process.env.motherduck_token?.trim();

export const serverEnv = {
  databaseUrl: process.env.DATABASE_URL,
  databaseProvider: database.provider as DatabaseProvider,
  motherduckDatabase:
    database.configured && database.config.provider === 'motherduck'
      ? database.config.database
      : process.env.MOTHERDUCK_DATABASE,
  resendApiKey: process.env.RESEND_API_KEY,
  enquiryToEmail: process.env.ENQUIRY_TO_EMAIL || 'rafiargsnti221169@gmail.com',
  enquiryFromEmail: process.env.ENQUIRY_FROM_EMAIL,
  // A dedicated salt is preferred. MotherDuck's high-entropy access token is
  // an acceptable fallback so a second secret is not required for that setup.
  rateLimitSalt:
    process.env.RATE_LIMIT_SALT ||
    (motherduckToken ? `dupaman-rate-limit:${motherduckToken}` : undefined) ||
    (import.meta.env.PROD ? undefined : 'dupaman-local-rate-limit'),
  siteUrl: process.env.PUBLIC_SITE_URL || 'https://dupaman.vercel.app',
};

export function hasDatabase(): boolean {
  return resolveDatabase().configured;
}

export function hasTransactionalEmail(): boolean {
  return Boolean(serverEnv.resendApiKey && serverEnv.enquiryFromEmail);
}

export function requireDatabase(): DatabaseConfig {
  const resolution = resolveDatabase();
  if (!resolution.configured) {
    throw new ConfigurationError(resolution.reason);
  }
  return resolution.config;
}

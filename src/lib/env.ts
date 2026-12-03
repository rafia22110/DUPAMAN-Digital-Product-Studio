export class ConfigurationError extends Error {
  constructor(message = 'This service is not configured yet.') {
    super(message);
    this.name = 'ConfigurationError';
  }
}

export const serverEnv = {
  databaseUrl: process.env.DATABASE_URL,
  resendApiKey: process.env.RESEND_API_KEY,
  enquiryToEmail: process.env.ENQUIRY_TO_EMAIL,
  enquiryFromEmail: process.env.ENQUIRY_FROM_EMAIL,
  rateLimitSalt:
    process.env.RATE_LIMIT_SALT || (import.meta.env.PROD ? undefined : 'dupaman-local-rate-limit'),
  siteUrl: process.env.PUBLIC_SITE_URL || 'https://dupaman.vercel.app',
};

export function hasDatabase(): boolean {
  return Boolean(serverEnv.databaseUrl);
}

export function hasTransactionalEmail(): boolean {
  return Boolean(serverEnv.resendApiKey && serverEnv.enquiryFromEmail);
}

export function requireDatabase(): string {
  if (!serverEnv.databaseUrl) {
    throw new ConfigurationError(
      'Enquiries, work orders and accounts need DATABASE_URL to be configured.',
    );
  }
  return serverEnv.databaseUrl;
}

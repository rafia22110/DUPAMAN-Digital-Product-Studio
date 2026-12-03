export interface EnquiryInput {
  name: string;
  email: string;
  company: string;
  interest: string;
  budget: string;
  timeline: string;
  message: string;
  consent: boolean;
  website: string;
}

export type ValidationResult =
  { ok: true; data: EnquiryInput } | { ok: false; errors: Record<string, string> };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const interests = new Set([
  'AI agents and systems',
  'Digital product or application',
  'Website or immersive experience',
  'Identity or creative direction',
  'Campaign or content',
  'Something else',
]);
const budgets = new Set(['Not sure yet', 'Under $5k', '$5k–$15k', '$15k–$40k', '$40k+']);
const timelines = new Set(['As soon as possible', '1–2 months', '3–6 months', 'Flexible']);

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function bool(value: unknown): boolean {
  return value === true || value === 'true' || value === 'on' || value === 'yes';
}

export function validateEnquiry(input: unknown): ValidationResult {
  const record = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const data: EnquiryInput = {
    name: text(record.name),
    email: text(record.email).toLowerCase(),
    company: text(record.company),
    interest: text(record.interest),
    budget: text(record.budget),
    timeline: text(record.timeline),
    message: text(record.message),
    consent: bool(record.consent),
    website: text(record.website),
  };
  const errors: Record<string, string> = {};

  if (data.name.length < 2 || data.name.length > 100) {
    errors.name = 'Enter your name (2–100 characters).';
  }
  if (!emailPattern.test(data.email) || data.email.length > 254) {
    errors.email = 'Enter a valid email address.';
  }
  if (data.company.length > 120) errors.company = 'Keep the company name under 120 characters.';
  if (!interests.has(data.interest)) errors.interest = 'Choose a valid project direction.';
  if (data.budget && !budgets.has(data.budget)) errors.budget = 'Choose a valid budget range.';
  if (data.timeline && !timelines.has(data.timeline)) {
    errors.timeline = 'Choose a valid timeline.';
  }
  if (data.message.length < 20 || data.message.length > 5000) {
    errors.message = 'Tell us a little more (20–5,000 characters).';
  }
  if (!data.consent) errors.consent = 'Please agree to the privacy note before sending.';

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data };
}

export function validateEmailAddress(value: unknown): string | null {
  const email = text(value).toLowerCase();
  if (email.length > 254 || !emailPattern.test(email)) return null;
  return email;
}

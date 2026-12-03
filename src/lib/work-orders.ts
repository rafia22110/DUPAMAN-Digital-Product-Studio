export interface WorkOrderInput {
  name: string;
  email: string;
  company: string;
  projectType: string;
  budget: string;
  timeline: string;
  scope: string;
  goals: string;
  consent: boolean;
  website: string;
}

export type WorkOrderValidation =
  { ok: true; data: WorkOrderInput } | { ok: false; errors: Record<string, string> };

export const projectTypes = [
  'AI product or agent system',
  'Web application or platform',
  'Marketing site or immersive experience',
  'Identity and digital art direction',
  'Campaign, content or creative technology',
] as const;

const budgetRanges = new Set([
  'Under $5k',
  '$5k–$15k',
  '$15k–$40k',
  '$40k–$80k',
  '$80k+',
  'Need guidance',
]);
const timelines = new Set(['2–4 weeks', '1–2 months', '3–6 months', 'Flexible']);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function bool(value: unknown): boolean {
  return value === true || value === 'true' || value === 'on' || value === 'yes';
}

export function validateWorkOrder(input: unknown): WorkOrderValidation {
  const record = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const data: WorkOrderInput = {
    name: text(record.name),
    email: text(record.email).toLowerCase(),
    company: text(record.company),
    projectType: text(record.projectType),
    budget: text(record.budget),
    timeline: text(record.timeline),
    scope: text(record.scope),
    goals: text(record.goals),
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
  if (!projectTypes.includes(data.projectType as (typeof projectTypes)[number])) {
    errors.projectType = 'Choose a valid project type.';
  }
  if (!budgetRanges.has(data.budget)) errors.budget = 'Choose a planning range.';
  if (!timelines.has(data.timeline)) errors.timeline = 'Choose a realistic timeline.';
  if (data.scope.length < 20 || data.scope.length > 6000) {
    errors.scope = 'Describe the scope in 20–6,000 characters.';
  }
  if (data.goals.length < 10 || data.goals.length > 3000) {
    errors.goals = 'Describe the desired outcome in 10–3,000 characters.';
  }
  if (!data.consent) errors.consent = 'Please agree to the privacy note before continuing.';

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data };
}

export interface Estimate {
  minimum: number;
  maximum: number;
  currency: 'USD';
  note: string;
}

const baseEstimates: Record<string, [number, number]> = {
  'AI product or agent system': [12000, 32000],
  'Web application or platform': [10000, 28000],
  'Marketing site or immersive experience': [7000, 20000],
  'Identity and digital art direction': [5000, 15000],
  'Campaign, content or creative technology': [6000, 18000],
};

/**
 * A transparent planning estimate, not a binding quotation.
 * Larger stated budgets never silently reduce the calculated scope range.
 */
export function estimateWorkOrder(
  input: Pick<WorkOrderInput, 'projectType' | 'timeline' | 'scope'>,
): Estimate {
  const [baseMinimum, baseMaximum] = baseEstimates[input.projectType] ?? [8000, 24000];
  const scopeFactor = input.scope.length > 2400 ? 1.25 : input.scope.length > 1000 ? 1.12 : 1;
  const urgencyFactor = input.timeline === '2–4 weeks' ? 1.18 : 1;
  const round = (value: number) => Math.round(value / 500) * 500;

  return {
    minimum: round(baseMinimum * scopeFactor * urgencyFactor),
    maximum: round(baseMaximum * scopeFactor * urgencyFactor),
    currency: 'USD',
    note: 'Indicative planning range only; not a binding quotation. A fixed quote follows a scope workshop and written delivery plan.',
  };
}

export function createWorkOrderReference(): string {
  const date = new Date().toISOString().slice(2, 10).replaceAll('-', '');
  const random = crypto.randomUUID().replaceAll('-', '').slice(0, 6).toUpperCase();
  return `DP-${date}-${random}`;
}

export function formatEstimate(estimate: Pick<Estimate, 'minimum' | 'maximum'>): string {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  });
  return `${formatter.format(estimate.minimum)}–${formatter.format(estimate.maximum)}`;
}

export interface DownloadResource {
  slug: string;
  title: string;
  description: string;
  filename: string;
  contentType: string;
  format: string;
  content: string;
}

export const downloads: DownloadResource[] = [
  {
    slug: 'project-brief',
    title: 'Digital product brief',
    description:
      'A focused brief for aligning audience, product promise, scope, content, success measures and constraints before design begins.',
    filename: 'dupaman-project-brief.md',
    contentType: 'text/markdown; charset=utf-8',
    format: 'Markdown',
    content: `# Digital product brief

## 1. Product in one sentence
For [audience] who need [problem], [product] is a [category] that [primary value].
Unlike [alternative], it [meaningful difference].

## 2. Evidence and audience
- Primary audience:
- Context of use:
- Top three needs, with evidence:
- Accessibility, language and device requirements:

## 3. Scope
- Must-have user journeys:
- Explicitly out of scope:
- Content and data we already have:
- Integrations and operational owners:

## 4. Experience principles
1. [Principle] — this means we will [observable decision].
2. [Principle] — this means we will not [anti-pattern].
3. [Principle] — this means we will [observable decision].

## 5. Success and constraints
- Primary success measure and baseline:
- Launch constraints:
- Budget and decision makers:
- Privacy, security or regulatory considerations:

## 6. First release
The smallest lovable release is [release]. It is ready when [acceptance criteria].
`,
  },
  {
    slug: 'ai-product-canvas',
    title: 'Responsible AI product canvas',
    description:
      'A structured canvas for model boundaries, human oversight, evaluation, data handling, failure states and operating cost.',
    filename: 'dupaman-ai-product-canvas.json',
    contentType: 'application/json; charset=utf-8',
    format: 'JSON',
    content: `{
  "product": "",
  "user_and_job_to_be_done": "",
  "model_role": "assist | classify | generate | retrieve | act",
  "human_oversight": {
    "review_required_before": [],
    "escalation_path": "",
    "appeal_or_correction_path": ""
  },
  "data": {
    "inputs": [],
    "retention": "",
    "personal_or_sensitive_data": false,
    "consent_and_lawful_basis": ""
  },
  "evaluation": {
    "quality_cases": [],
    "adversarial_cases": [],
    "accessibility_cases": [],
    "acceptance_threshold": ""
  },
  "failure_design": {
    "low_confidence_state": "",
    "unavailable_state": "",
    "harmful_output_guardrail": ""
  },
  "operations": {
    "owner": "",
    "monitoring": [],
    "cost_budget": "",
    "rollback_plan": ""
  }
}
`,
  },
  {
    slug: 'launch-checklist',
    title: 'Experience launch checklist',
    description:
      'A practical pre-launch checklist covering content, accessibility, performance, security, measurement and handover.',
    filename: 'dupaman-launch-checklist.md',
    contentType: 'text/markdown; charset=utf-8',
    format: 'Markdown',
    content: `# Experience launch checklist

## Content and trust
- [ ] Every project is labelled live, concept or alpha accurately.
- [ ] Image, font and data provenance is documented.
- [ ] Claims, testimonials and metrics have evidence.
- [ ] Contact, privacy and error states use plain language.

## Accessibility
- [ ] Complete every journey with keyboard only.
- [ ] Test visible focus, headings, labels and status announcements.
- [ ] Check 200% zoom, reflow and reduced motion.
- [ ] Run automated accessibility checks, then manually test critical flows.

## Performance and resilience
- [ ] Serve responsive modern images with stable dimensions.
- [ ] Test slow network, offline failure and third-party failure.
- [ ] Keep primary content usable without non-essential JavaScript.
- [ ] Check that no development or preview URLs remain in production.

## Security and privacy
- [ ] Validate and rate-limit every public mutation.
- [ ] Use secure, HttpOnly, SameSite session cookies.
- [ ] Keep secrets in server-only environment variables.
- [ ] Document retention and provide a working privacy contact.

## Handover
- [ ] Production build, type check and tests pass in CI.
- [ ] Backup, restore and rollback procedures are documented.
- [ ] Analytics and alerts have a named owner.
- [ ] Editors know how to update content without changing layout code.
`,
  },
];

export function getDownload(slug: string): DownloadResource | undefined {
  return downloads.find((resource) => resource.slug === slug);
}

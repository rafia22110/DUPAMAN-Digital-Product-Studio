import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEnquiry, validateEmailAddress } from '../../src/lib/validation.ts';
import { estimateWorkOrder, formatEstimate, validateWorkOrder } from '../../src/lib/work-orders.ts';

const validEnquiry = {
  name: 'A Studio Partner',
  email: 'partner@example.com',
  company: 'Example Studio',
  interest: 'AI agents and systems',
  budget: '$15k–$40k',
  timeline: '1–2 months',
  message: 'We need a thoughtful AI product with a clear human review path.',
  consent: 'yes',
  website: '',
};

test('validateEnquiry accepts a complete, valid brief and normalizes email', () => {
  const result = validateEnquiry({ ...validEnquiry, email: ' PARTNER@EXAMPLE.COM ' });
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.data.email, 'partner@example.com');
});

test('validateEnquiry reports field-level errors without throwing', () => {
  const result = validateEnquiry({ name: 'A', email: 'bad', message: 'short' });
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.match(result.errors.name || '', /2–100/);
    assert.match(result.errors.email || '', /valid email/);
    assert.match(result.errors.interest || '', /project direction/);
    assert.match(result.errors.message || '', /20–5,000/);
    assert.match(result.errors.consent || '', /privacy/);
  }
});

test('validateEnquiry rejects unexpected select values', () => {
  const result = validateEnquiry({ ...validEnquiry, budget: '<script>' });
  assert.equal(result.ok, false);
  if (!result.ok) assert.ok(result.errors.budget);
});

test('validateEmailAddress rejects malformed addresses', () => {
  assert.equal(validateEmailAddress('person@example.com'), 'person@example.com');
  assert.equal(validateEmailAddress('not-an-email'), null);
  assert.equal(validateEmailAddress(''), null);
});

const validOrder = {
  name: 'Product Lead',
  email: 'lead@example.com',
  company: '',
  projectType: 'AI product or agent system',
  budget: '$15k–$40k',
  timeline: '1–2 months',
  goals: 'Reduce response time while keeping a clear human review path.',
  scope: 'A responsive product workspace, an agent orchestration API and an evaluation dashboard.',
  consent: 'yes',
  website: '',
};

test('validateWorkOrder accepts a complete project brief', () => {
  const result = validateWorkOrder(validOrder);
  assert.equal(result.ok, true);
});

test('validateWorkOrder enforces scope, privacy and option boundaries', () => {
  const result = validateWorkOrder({
    ...validOrder,
    projectType: 'Unknown',
    budget: '0',
    timeline: 'Yesterday',
    goals: 'short',
    scope: 'tiny',
    consent: false,
  });
  assert.equal(result.ok, false);
  if (!result.ok) {
    for (const field of ['projectType', 'budget', 'timeline', 'goals', 'scope', 'consent']) {
      assert.ok(result.errors[field], `Expected an error for ${field}`);
    }
  }
});

test('estimateWorkOrder is deterministic and never returns a fixed quote', () => {
  const standard = estimateWorkOrder(validOrder);
  const repeated = estimateWorkOrder(validOrder);
  assert.deepEqual(standard, repeated);
  assert.equal(standard.currency, 'USD');
  assert.ok(standard.minimum > 0);
  assert.ok(standard.maximum > standard.minimum);
  assert.match(standard.note, /not a binding quotation/i);
  assert.match(formatEstimate(standard), /–/);
});

test('estimateWorkOrder accounts for urgency and detailed scope', () => {
  const standard = estimateWorkOrder(validOrder);
  const urgent = estimateWorkOrder({
    ...validOrder,
    timeline: '2–4 weeks',
    scope: `${validOrder.scope} ${'Additional integration and migration detail. '.repeat(60)}`,
  });
  assert.ok(urgent.minimum > standard.minimum);
  assert.ok(urgent.maximum > standard.maximum);
});

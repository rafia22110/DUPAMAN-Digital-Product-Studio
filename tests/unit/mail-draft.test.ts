import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deliverContact, type ContactService } from '../../src/lib/contact-delivery.ts';
const input = {
  name: 'Test',
  email: 'person@example.com',
  interest: 'AI agents and systems',
  message: 'Testing direct contact with Hebrew שלום',
  consent: 'yes',
  to: 'others@example.com',
};
const service: ContactService = {
  CONTACT_LIMIT: { limit: async () => ({ success: true }) },
  CONTACT_MAIL: {
    send: async (message: EmailMessageBuilder | EmailMessage) => {
      assert.equal(message.from, 'contact@forms.dupaman.com');
      assert.equal(message.to, 'rafiargsnti221169@gmail.com');
      assert.ok('replyTo' in message);
      assert.equal(message.replyTo, input.email);
      assert.ok(message.text?.includes('שלום'));
      return { messageId: 'test' };
    },
  },
};
test('only sends to the fixed inbox with reply-to set to the visitor', async () =>
  assert.equal(await deliverContact(input, 'visitor', service), 200));
test('rejects invalid input, honeypot and attempts to inject headers', async () => {
  for (const item of [
    { website: 'spam' },
    { email: 'a@b.co,c@d.co' },
    { name: 'a\r\nBcc: spam' },
    { consent: false },
  ])
    assert.equal(await deliverContact({ ...input, ...item }, 'visitor', service), 400);
});
test('refuses to report delivery without a configured provider, quota or receipt', async () => {
  assert.equal(await deliverContact(input, 'visitor', {}), 503);
  assert.equal(
    await deliverContact(input, 'visitor', {
      ...service,
      CONTACT_LIMIT: { limit: async () => ({ success: false }) },
    }),
    429,
  );
  assert.equal(
    await deliverContact(input, 'visitor', {
      ...service,
      CONTACT_MAIL: { send: async () => ({ messageId: '' }) },
    }),
    502,
  );
});
test('server calculates the quote independently of client values', async () => {
  const brief = {
    ...input,
    projectType: 'AI product or agent system',
    goals: 'Our goals are clear',
    scope: 'A small project with a clear scope שלום',
    budget: 'Need guidance',
    timeline: 'Flexible',
    estimate: '$1',
  };
  assert.equal(
    await deliverContact(brief, 'visitor', {
      ...service,
      CONTACT_MAIL: {
        send: async (message: EmailMessageBuilder | EmailMessage) => {
          assert.ok('text' in message && message.text?.includes('$12,000–$32,000'));
          return { messageId: 'test' };
        },
      },
    }),
    200,
  );
});

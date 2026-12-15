import { test } from 'node:test';
import assert from 'node:assert/strict';
import { composeLinks, recipient } from '../../src/lib/mail-draft.ts';
test('Gmail and mailto preserve Unicode and cannot add extra recipients', () => {
  const body = 'שלום + % &bcc=invalid@example.com\n#1';
  const links = composeLinks('Brief\r\nBcc: test', body);
  assert.equal(links.needsPaste, false);
  for (const url of [new URL(links.gmail), new URL(links.mailto)]) {
    assert.equal(url.searchParams.get('to') || url.pathname, recipient);
    assert.equal(url.searchParams.get('body'), body.replace('\n', '\r\n'));
    assert.equal(url.searchParams.has('bcc'), false);
    assert.doesNotMatch(url.searchParams.get('subject') || url.searchParams.get('su')!, /[\r\n]/);
  }
});
test('long encoded content is never partially handed off', () => {
  const links = composeLinks('DUPAMAN', 'א'.repeat(500));
  assert.ok(links.needsPaste);
  for (const url of [links.gmail, links.mailto])
    assert.equal(new URL(url).searchParams.has('body'), false);
});

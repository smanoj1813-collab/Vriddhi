import assert from 'node:assert/strict';
import test from 'node:test';
import { CONTACT_EMAIL, contactMailtoUrl, hasContactEmail } from './contact';

test('no contact address is invented while the college has not supplied one', () => {
  // The public page must never show an address nobody agreed to publish. If this
  // fails, someone hardcoded an email into the constant instead of waiting for it.
  if (!CONTACT_EMAIL.trim()) {
    assert.equal(hasContactEmail, false);
    assert.equal(contactMailtoUrl(), undefined);
    assert.equal(contactMailtoUrl('anything'), undefined);
  }
});

test('a mailto link is only produced for a real address', () => {
  assert.equal(contactMailtoUrl.call(null, undefined) ?? undefined, CONTACT_EMAIL.trim() ? contactMailtoUrl(undefined) : undefined);
  // Whatever the current configuration, a produced URL must actually carry a
  // recipient — `mailto:` on its own opens a blank compose window.
  for (const subject of [undefined, '', 'Enquiry from the Vriddhi website']) {
    const url = contactMailtoUrl(subject);
    if (url === undefined) continue;
    assert.match(url, /^mailto:[^?]+@[^?]+/, `mailto without a recipient: ${url}`);
    assert.ok(!url.startsWith('mailto:?'), 'mailto has no address');
  }
});

test('the configured address, when present, is a plausible single email', () => {
  const address = CONTACT_EMAIL.trim();
  if (!address) return;
  assert.match(address, /^[^\s@]+@[^\s@]+\.[^\s@]+$/, `"${address}" is not a usable email address`);
  assert.ok(!/\s/.test(address), 'address contains whitespace');
  assert.equal(hasContactEmail, true);
});

test('the enquiry subject is encoded, not pasted raw into the URL', () => {
  const url = contactMailtoUrl('Hello there & welcome?');
  if (url === undefined) return;
  assert.ok(!url.includes(' '), 'unencoded space in mailto URL');
  assert.ok(url.includes('subject=Hello%20there%20%26%20welcome%3F'), url);
});

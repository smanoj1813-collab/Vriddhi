import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const firebaseConfig = JSON.parse(readFileSync(new URL('../firebase.json', import.meta.url), 'utf8'));
const hostingHeaders = firebaseConfig.hosting?.headers ?? [];
const globalHeaders = hostingHeaders.find((entry) => entry.source === '**')?.headers ?? [];
const header = (name) => globalHeaders.find((entry) => entry.key.toLowerCase() === name.toLowerCase())?.value;

test('Firebase Hosting enforces a complete content security policy', () => {
  const policy = header('Content-Security-Policy');
  assert.ok(policy, 'the global Hosting headers must include Content-Security-Policy');
  assert.equal(header('Content-Security-Policy-Report-Only'), undefined,
    'the active policy must not be left report-only');

  const directives = new Map(policy.split(';').map((part) => {
    const [name, ...values] = part.trim().split(/\s+/);
    return [name, values];
  }));

  for (const directive of [
    'default-src', 'script-src', 'style-src', 'font-src', 'img-src', 'connect-src',
    'frame-src', 'worker-src', 'manifest-src', 'object-src', 'base-uri',
    'form-action', 'frame-ancestors',
  ]) {
    assert.ok(directives.has(directive), `CSP must explicitly declare ${directive}`);
  }

  assert.deepEqual(directives.get('default-src'), ["'self'"]);
  assert.deepEqual(directives.get('object-src'), ["'none'"]);
  assert.deepEqual(directives.get('base-uri'), ["'self'"]);
  assert.deepEqual(directives.get('frame-ancestors'), ["'self'"]);
  assert.deepEqual(directives.get('form-action'), ["'self'"]);
  assert.ok(!directives.get('script-src').includes("'unsafe-eval'"),
    'CSP must not permit eval-based script execution');
  assert.ok(directives.get('script-src').includes('https://www.recaptcha.net'),
    'Firebase Auth / reCAPTCHA scripts must remain allowed');
  assert.ok(directives.get('connect-src').includes('https://*.cloudfunctions.net'),
    'the Functions API must remain reachable');
  assert.ok(directives.get('connect-src').includes('https://firebasestorage.googleapis.com'),
    'Firebase Storage must remain reachable');
});

test('Firebase Hosting retains baseline anti-sniffing and frame headers', () => {
  assert.equal(header('X-Content-Type-Options'), 'nosniff');
  assert.equal(header('X-Frame-Options'), 'SAMEORIGIN');
  assert.equal(header('Referrer-Policy'), 'strict-origin-when-cross-origin');
});

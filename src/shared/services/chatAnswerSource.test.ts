// src/shared/services/chatAnswerSource.test.ts
//
// The transport parses `answeredBy` out of whatever the server sent. That block
// is untrusted input: an older deployed bundle omits it entirely, and a future
// one could send anything. A malformed block must degrade to "unknown", never
// throw and never invent a model name.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { providerLabel, readAnsweredBy, readAudience } from './chatAnswerSource';

describe('readAnsweredBy', () => {
  it('reads a well-formed block', () => {
    assert.deepEqual(readAnsweredBy({ provider: 'gemini', model: 'gemini-3.1-flash-lite' }), {
      provider: 'gemini',
      model: 'gemini-3.1-flash-lite',
    });
    assert.deepEqual(readAnsweredBy({ provider: 'deepseek', model: 'deepseek-chat' }), {
      provider: 'deepseek',
      model: 'deepseek-chat',
    });
  });

  it('returns undefined when the server sent nothing (older bundle)', () => {
    for (const raw of [undefined, null, {}, { provider: null, model: null }, 'gemini', 42]) {
      assert.equal(readAnsweredBy(raw), undefined, `expected undefined for ${JSON.stringify(raw)}`);
    }
  });

  it('never invents a provider it does not recognise', () => {
    const parsed = readAnsweredBy({ provider: 'anthropic', model: 'claude-3' });
    assert.equal(parsed?.provider, null, 'an unknown provider must not be echoed as if it were known');
    // The model name is still useful for support, even when the provider is not.
    assert.equal(parsed?.model, 'claude-3');
  });

  it('ignores a blank or non-string model', () => {
    assert.equal(readAnsweredBy({ provider: 'openai', model: '   ' })?.model, null);
    assert.equal(readAnsweredBy({ provider: 'openai', model: 7 })?.model, null);
  });
});

describe('readAudience', () => {
  it('accepts only the two known audience values', () => {
    assert.equal(readAudience('staff'), 'staff');
    assert.equal(readAudience('student'), 'student');
    for (const raw of [undefined, null, '', 'admin', 'STAFF', 1, {}]) {
      assert.equal(readAudience(raw), undefined, `expected undefined for ${JSON.stringify(raw)}`);
    }
  });
});

describe('providerLabel', () => {
  it('names the provider a user would recognise', () => {
    assert.equal(providerLabel({ provider: 'gemini', model: 'gemini-3.1-flash-lite' }, 'student'), 'Gemini');
    assert.equal(providerLabel({ provider: 'openai', model: 'gpt-4o-mini' }, 'student'), 'GPT');
    assert.equal(providerLabel({ provider: 'deepseek', model: 'deepseek-chat' }, 'student'), 'DeepSeek');
  });

  it('distinguishes the staff route, because it is the premium one', () => {
    assert.equal(providerLabel({ provider: 'gemini', model: 'gemini-2.5-flash' }, 'staff'), 'Gemini · staff');
    assert.equal(providerLabel({ provider: 'openai', model: 'gpt-4o-mini' }, 'staff'), 'GPT · staff');
  });

  it('never pretends an unknown provider is a model', () => {
    // No attribution -> a product label, not "answered by undefined".
    assert.equal(providerLabel(undefined, 'student'), 'Vriddhi AI');
    assert.equal(providerLabel({ provider: null, model: 'something' }, 'student'), 'Vriddhi AI');
    assert.equal(providerLabel(undefined, 'staff'), 'Staff AI');
    for (const bad of [undefined, { provider: null, model: null }]) {
      assert.doesNotMatch(providerLabel(bad as any, 'student'), /undefined|null|NaN/);
    }
  });
});

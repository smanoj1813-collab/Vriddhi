// functions/test/corsPolicy.test.ts
//
// Pins the CORS allowlist shared by the api and pdf Express apps: only the
// project's own Hosting origins (plus localhost outside deployed runtimes)
// may read credentialed responses. Reflecting arbitrary origins with
// credentials would let any website read API responses with a leaked token.

import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { isAllowedOrigin } from '../src/corsPolicy'

const original = process.env.K_SERVICE

afterEach(() => {
  if (original === undefined) delete process.env.K_SERVICE
  else process.env.K_SERVICE = original
})

describe('isAllowedOrigin', () => {
  it('allows the project hosting origins in any runtime', () => {
    delete process.env.K_SERVICE
    assert.equal(isAllowedOrigin('https://vriddhi-academic.web.app'), true)
    assert.equal(isAllowedOrigin('https://vriddhi-academic.firebaseapp.com'), true)
    process.env.K_SERVICE = 'api'
    assert.equal(isAllowedOrigin('https://vriddhi-academic.web.app'), true)
  })

  it('allows requests without an Origin header (non-browser clients)', () => {
    assert.equal(isAllowedOrigin(undefined), true)
    assert.equal(isAllowedOrigin(null), true)
  })

  it('allows localhost dev origins only outside deployed runtimes', () => {
    delete process.env.K_SERVICE
    assert.equal(isAllowedOrigin('http://localhost:5173'), true)
    assert.equal(isAllowedOrigin('http://127.0.0.1:5173'), true)
    process.env.K_SERVICE = 'api'
    assert.equal(isAllowedOrigin('http://localhost:5173'), false)
  })

  it('rejects arbitrary and look-alike web origins', () => {
    delete process.env.K_SERVICE
    assert.equal(isAllowedOrigin('https://evil.example'), false)
    assert.equal(isAllowedOrigin('https://vriddhi-academic.web.app.evil.example'), false)
    assert.equal(isAllowedOrigin('https://sub.vriddhi-academic.web.app'), false)
    assert.equal(isAllowedOrigin('not a url'), false)
  })
})

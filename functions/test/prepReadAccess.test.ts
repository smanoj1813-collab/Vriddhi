import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { canReadPrepSubject, canReadPrepTopic } from '../src/prepReadAccess'

describe('public Prep API read visibility', () => {
  it('exposes only published subjects outside Studio', () => {
    assert.equal(canReadPrepSubject('published', false), true)
    assert.equal(canReadPrepSubject('draft', false), false)
    assert.equal(canReadPrepSubject('review', false), false)
    assert.equal(canReadPrepSubject(undefined, false), false)
    assert.equal(canReadPrepSubject('draft', true), true)
  })

  it('requires both the parent subject and topic to be published outside Studio', () => {
    assert.equal(canReadPrepTopic('published', 'published', false), true)
    assert.equal(canReadPrepTopic('draft', 'published', false), false)
    assert.equal(canReadPrepTopic('published', 'draft', false), false)
    assert.equal(canReadPrepTopic('published', undefined, false), false)
    assert.equal(canReadPrepTopic('draft', 'draft', true), true)
  })
})

// functions/test/chatModelRouting.test.ts
//
// Decision R1 — per-role model routing for the AI chat.
//
// The regression this pins: the chat route used GPT only as a *failure* fallback,
// so "which model answered whom" was an accident of an error rather than a
// decision. A staff member asking about fee reconciliation and a student asking
// what a null hypothesis is travelled the same path.

import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'

import {
  DEFAULT_PREMIUM_ROLES,
  OPENAI_CHAT_MODEL,
  chatAudience,
  premiumRoles,
  routeChatForRole,
} from '../src/config/chatModelRouting'

const ENV_KEYS = [
  'AI_CHAT_PREMIUM_ROLES',
  'AI_CHAT_STUDENT_PROVIDER',
  'AI_CHAT_STAFF_PROVIDER',
]
const originalEnv = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]))

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (originalEnv[key] === undefined) delete process.env[key]
    else process.env[key] = originalEnv[key]
  }
})

describe('chat model routing', () => {
  it('sends students to the cheap tier and staff to the quality tier', () => {
    delete process.env.AI_CHAT_PREMIUM_ROLES
    const student = routeChatForRole('student')
    assert.equal(student.audience, 'student')
    assert.equal(student.geminiTier, 'fast', 'student chat is a high-volume, low-stakes workload')

    for (const role of DEFAULT_PREMIUM_ROLES) {
      const staff = routeChatForRole(role)
      assert.equal(staff.audience, 'staff', `${role} should be routed as staff`)
      assert.equal(staff.geminiTier, 'quality', `${role} answers are acted on; they need the quality tier`)
    }
  })

  it('always names a fallback provider that is not the primary', () => {
    for (const role of ['student', 'faculty', 'admin', 'someone-new']) {
      const route = routeChatForRole(role)
      assert.notEqual(route.primary, route.fallback, `${role} has no real fallback`)
      assert.equal(route.reason.length > 0, true, `${role} route has no explanation`)
    }
  })

  it('treats an unknown or missing role as a student', () => {
    // Being wrong towards the cheap route costs tokens; being wrong towards the
    // premium route costs money on every message from an unclassified account.
    for (const role of [undefined, '', '  ', 'visitor', 'parent']) {
      const route = routeChatForRole(role as string | undefined)
      assert.equal(route.audience, 'student', `${JSON.stringify(role)} should route as student`)
      assert.equal(route.geminiTier, 'fast')
    }
  })

  it('is case and whitespace insensitive', () => {
    assert.equal(chatAudience('  FACULTY '), 'staff')
    assert.equal(chatAudience('Admin'), 'staff')
    assert.equal(chatAudience('STUDENT'), 'student')
  })

  it('lets the operator force a provider per class', () => {
    process.env.AI_CHAT_STUDENT_PROVIDER = 'openai'
    const student = routeChatForRole('student')
    assert.equal(student.primary, 'openai')
    assert.equal(student.fallback, 'gemini')
    assert.match(student.reason, /AI_CHAT_STUDENT_PROVIDER/)

    process.env.AI_CHAT_STAFF_PROVIDER = 'openai'
    const staff = routeChatForRole('faculty')
    assert.equal(staff.primary, 'openai')
    assert.equal(staff.fallback, 'gemini')
  })

  it('ignores a typo in a provider override instead of rerouting spend', () => {
    process.env.AI_CHAT_STUDENT_PROVIDER = 'gpt4'
    const route = routeChatForRole('student')
    assert.equal(route.primary, 'gemini', 'a typo must not change which provider is billed')
    assert.doesNotMatch(route.reason, /gpt4/)
  })

  it('lets the operator redefine who counts as staff', () => {
    process.env.AI_CHAT_PREMIUM_ROLES = 'librarian, faculty'
    assert.deepEqual(premiumRoles(), ['librarian', 'faculty'])
    assert.equal(chatAudience('librarian'), 'staff')
    assert.equal(chatAudience('admin'), 'student', 'admin was removed from the premium list')

    // An explicitly empty list is an instruction, not a missing value.
    process.env.AI_CHAT_PREMIUM_ROLES = ''
    assert.deepEqual(premiumRoles(), [])
    assert.equal(chatAudience('superadmin'), 'student')
  })

  it('names one OpenAI chat model, and a cheap one', () => {
    assert.equal(OPENAI_CHAT_MODEL, 'gpt-4o-mini')
  })
})

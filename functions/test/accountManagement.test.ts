// Unit tests for the pure claim surgery behind clearMyMustChangePassword.
// The callable itself is thin (self-only by construction: it reads
// request.auth.uid and never accepts a target), so the risk lives in the
// claim copy — dropping or mutating any other claim would silently strip a
// user's role or college scope.
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { resolveCallerIdentity, stripMustChangePassword } from '../src/identityShared'

test('stripMustChangePassword removes only the mustChangePassword claim', () => {
  const claims = {
    role: 'operations',
    collegeId: 'PZIg0HN9vG2kMo4Sb0YM',
    mustChangePassword: true,
  }
  const next = stripMustChangePassword(claims)
  assert.deepEqual(next, { role: 'operations', collegeId: 'PZIg0HN9vG2kMo4Sb0YM' })
  // The original object must not be mutated (it is the live customClaims record).
  assert.equal(claims.mustChangePassword, true)
})

test('stripMustChangePassword is a no-op copy when the flag is absent', () => {
  const claims = { role: 'student', collegeId: 'c1' }
  const next = stripMustChangePassword(claims)
  assert.deepEqual(next, claims)
  assert.notEqual(next, claims) // still a fresh object
})

test('stripMustChangePassword tolerates null/undefined claims', () => {
  assert.deepEqual(stripMustChangePassword(null), {})
  assert.deepEqual(stripMustChangePassword(undefined), {})
})

test('stripMustChangePassword preserves identity: false flags and custom claims', () => {
  const claims = {
    role: 'faculty',
    mustChangePassword: false,
    collegeId: 'c2',
    department: 'Commerce',
  }
  const next = stripMustChangePassword(claims)
  assert.deepEqual(next, { role: 'faculty', collegeId: 'c2', department: 'Commerce' })
})

// ─── resolveCallerIdentity (verifyCaller's pure decision) ───────────────────
// Claim-first because the Firestore rules enforce the token claims: the
// users-document role must never widen or narrow what the token already
// says. The document survives only for pre-claims tokens.

test('resolveCallerIdentity prefers the token claim over the users document', () => {
  const identity = resolveCallerIdentity({
    claimRole: 'faculty',
    claimCollegeId: 'college-claim',
    usersDoc: { role: 'student', collegeId: 'college-doc', name: 'Doc Name' },
    hasSuperadminMarker: false,
  })
  assert.deepEqual(identity, { role: 'faculty', collegeId: 'college-claim', name: 'Doc Name' })
})

test('resolveCallerIdentity falls back to the document when the token has no claim', () => {
  const identity = resolveCallerIdentity({
    claimRole: null,
    claimCollegeId: null,
    usersDoc: { role: 'Teacher', collegeId: '  college-a  ' },
    hasSuperadminMarker: false,
  })
  assert.equal(identity?.role, 'faculty') // canonicalised spelling
  assert.equal(identity?.collegeId, 'college-a') // trimmed
})

test('resolveCallerIdentity trusts a claim when the document is gone', () => {
  const identity = resolveCallerIdentity({
    claimRole: 'hod',
    claimCollegeId: 'college-9',
    usersDoc: null,
    hasSuperadminMarker: false,
  })
  assert.deepEqual(identity, { role: 'hod', collegeId: 'college-9', name: undefined })
})

test('resolveCallerIdentity resolves the superadmin marker as the last resort', () => {
  const identity = resolveCallerIdentity({
    claimRole: null,
    claimCollegeId: null,
    usersDoc: null,
    hasSuperadminMarker: true,
  })
  assert.equal(identity?.role, 'superadmin')
})

test('resolveCallerIdentity returns null when nothing resolves the caller', () => {
  assert.equal(
    resolveCallerIdentity({
      claimRole: null,
      claimCollegeId: null,
      usersDoc: null,
      hasSuperadminMarker: false,
    }),
    null,
  )
})

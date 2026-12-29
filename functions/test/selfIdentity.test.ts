// functions/test/selfIdentity.test.ts
//
// Run with: npm --prefix functions run test:unit
//
// Pins the claim-decision table of syncMyIdentity. The production "My
// Attendance: Missing or insufficient permissions" bug came from accounts in
// exactly these shapes: the users document has the role but the token has no
// collegeId claim (or a different one), and legacy accounts that have no
// users document at all. The client now detects the first two by comparing
// role AND collegeId (src/shared/utils/identityClaims.ts); this table is the
// server side of the same contract.

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  profileLookupAnchors,
  resolveIdentityTarget,
  type IdentityLookupFacts,
} from '../src/selfIdentity.ts'

const COLLEGE_A = 'college-a'

function facts(overrides: Partial<IdentityLookupFacts> = {}): IdentityLookupFacts {
  return {
    hasSuperadminProfile: false,
    usersDoc: null,
    profileDoc: null,
    claimedCollegeId: null,
    ...overrides,
  }
}

describe('resolveIdentityTarget — users document', () => {
  it('uses the users document for role and college', () => {
    const target = resolveIdentityTarget(
      facts({ usersDoc: { role: 'faculty', collegeId: COLLEGE_A } }),
    )
    assert.deepEqual(target, { role: 'faculty', collegeId: COLLEGE_A, source: 'users' })
  })

  it('canonicalises role spellings from the users document', () => {
    const target = resolveIdentityTarget(
      facts({ usersDoc: { role: 'Teacher', collegeId: COLLEGE_A } }),
    )
    assert.equal(target.role, 'faculty')
  })

  it('keeps the token college claim when the users document has no college', () => {
    // Tenancy may legitimately live only on the token: the claim the account
    // already carries is the target, not a reason to loop.
    const target = resolveIdentityTarget(
      facts({
        usersDoc: { role: 'faculty' },
        claimedCollegeId: COLLEGE_A,
      }),
    )
    assert.deepEqual(target, { role: 'faculty', collegeId: COLLEGE_A, source: 'claim' })
  })

  it('reports a null college when neither document nor claim carries one', () => {
    const target = resolveIdentityTarget(facts({ usersDoc: { role: 'faculty' } }))
    assert.equal(target.role, 'faculty')
    assert.equal(target.collegeId, null)
  })

  it('ignores a users document whose role is not provisionable', () => {
    const target = resolveIdentityTarget(
      facts({
        usersDoc: { role: 'wizard', collegeId: COLLEGE_A },
        profileDoc: { collection: 'faculty', data: { collegeId: COLLEGE_A } },
      }),
    )
    assert.equal(target.role, 'faculty')
    assert.equal(target.source, 'profile')
  })
})

describe('resolveIdentityTarget — profile fallback (legacy accounts)', () => {
  it('fills role AND college from the role profile collection', () => {
    // No users document at all: the shape of faculty accounts provisioned
    // before the users-document work.
    const target = resolveIdentityTarget(
      facts({ profileDoc: { collection: 'faculty', data: { collegeId: COLLEGE_A } } }),
    )
    assert.deepEqual(target, { role: 'faculty', collegeId: COLLEGE_A, source: 'profile' })
  })

  it('keeps the users role and adds the profile college when the users doc lacks one', () => {
    const target = resolveIdentityTarget(
      facts({
        usersDoc: { role: 'faculty' },
        profileDoc: { collection: 'faculty', data: { collegeId: COLLEGE_A } },
      }),
    )
    assert.deepEqual(target, { role: 'faculty', collegeId: COLLEGE_A, source: 'users' })
  })

  it('never mints a role from the profile document role field — membership only', () => {
    // A manager can write role: 'hod' on a faculty profile; the fallback must
    // still issue 'faculty', or that field becomes an escalation path.
    const target = resolveIdentityTarget(
      facts({
        profileDoc: {
          collection: 'faculty',
          data: { role: 'hod', collegeId: COLLEGE_A },
        },
      }),
    )
    assert.equal(target.role, 'faculty')
  })

  it('keeps the token college when the profile has none either', () => {
    const target = resolveIdentityTarget(
      facts({
        profileDoc: { collection: 'faculty', data: { name: 'Legacy Faculty' } },
        claimedCollegeId: COLLEGE_A,
      }),
    )
    assert.deepEqual(target, { role: 'faculty', collegeId: COLLEGE_A, source: 'claim' })
  })

  it('supports student profiles the same way', () => {
    const target = resolveIdentityTarget(
      facts({
        profileDoc: { collection: 'students', data: { collegeId: COLLEGE_A } },
      }),
    )
    assert.deepEqual(target, { role: 'student', collegeId: COLLEGE_A, source: 'profile' })
  })
})

describe('resolveIdentityTarget — superadmin', () => {
  it('lets the marker document decide, and strips any college', () => {
    const target = resolveIdentityTarget(
      facts({
        hasSuperadminProfile: true,
        usersDoc: { role: 'superadmin', collegeId: COLLEGE_A },
        claimedCollegeId: COLLEGE_A,
      }),
    )
    assert.deepEqual(target, { role: 'superadmin', collegeId: null, source: 'superadmin' })
  })
})

describe('resolveIdentityTarget — nothing found', () => {
  it('reports no identity when no document exists', () => {
    const target = resolveIdentityTarget(facts())
    assert.deepEqual(target, { role: null, collegeId: null, source: 'none' })
  })

  it('still reports no identity when only a claim exists', () => {
    // A claim with no document behind it is not an identity the self-heal
    // can vouch for; the identity repair (with its full tenant scan) owns
    // that case.
    const target = resolveIdentityTarget(facts({ claimedCollegeId: COLLEGE_A }))
    assert.equal(target.role, null)
  })
})

describe('resolveIdentityTarget — college-id field spellings (legacy importers)', () => {
  it('reads collegeID from a faculty profile document', () => {
    // The client faculty mapper resolves `collegeId || collegeID`; the repair
    // must see the same college or it mints a null-college claim and every
    // tenant write (staffAttendance, papers) stays denied.
    const target = resolveIdentityTarget(
      facts({ profileDoc: { collection: 'faculty', data: { collegeID: COLLEGE_A } } }),
    )
    assert.deepEqual(target, { role: 'faculty', collegeId: COLLEGE_A, source: 'profile' })
  })

  it('reads college_id from a users document', () => {
    const target = resolveIdentityTarget(
      facts({ usersDoc: { role: 'hod', college_id: COLLEGE_A } }),
    )
    assert.equal(target.collegeId, COLLEGE_A)
  })

  it('prefers collegeId over the legacy spellings', () => {
    const target = resolveIdentityTarget(
      facts({ usersDoc: { role: 'faculty', collegeId: COLLEGE_A, collegeID: 'college-other' } }),
    )
    assert.equal(target.collegeId, COLLEGE_A)
  })

  it('trims whitespace around imported college ids', () => {
    const target = resolveIdentityTarget(
      facts({ profileDoc: { collection: 'mentors', data: { collegeId: '  college-a  ' } } }),
    )
    assert.equal(target.collegeId, COLLEGE_A)
  })
})

describe('the two production stale-claim shapes (client/server agreement)', () => {
  it('correct role + missing college claim → server re-issues from the profile', () => {
    // Token: { role: 'faculty' } (no college). Profile: college-a.
    // detectClaimStaleness flags collegeStale; this table says the sync will
    // set { role: 'faculty', collegeId: 'college-a' } → alreadyCorrect false →
    // claims re-issued → force-refreshed token matches.
    const target = resolveIdentityTarget(
      facts({
        usersDoc: { role: 'faculty', collegeId: COLLEGE_A },
        claimedCollegeId: null,
      }),
    )
    assert.equal(target.role, 'faculty')
    assert.equal(target.collegeId, COLLEGE_A)
  })

  it('correct role + wrong college claim → server re-issues the profile college', () => {
    const target = resolveIdentityTarget(
      facts({
        usersDoc: { role: 'faculty', collegeId: COLLEGE_A },
        claimedCollegeId: 'college-b',
      }),
    )
    assert.equal(target.collegeId, COLLEGE_A)
  })

  it('repaired token/profile agreement → alreadyCorrect, no churn', () => {
    const target = resolveIdentityTarget(
      facts({
        usersDoc: { role: 'faculty', collegeId: COLLEGE_A },
        claimedCollegeId: COLLEGE_A,
      }),
    )
    assert.deepEqual(target, { role: 'faculty', collegeId: COLLEGE_A, source: 'users' })
  })
})

describe('resolveIdentityTarget — college office roster', () => {
  // `accounts` and `operations` are the only roles with no top-level profile
  // collection; they are filed at colleges/{cid}/officeStaff/{uid}. Before this
  // the roster was invisible to the self-heal, so an office account with stale
  // claims had exactly one remedy: a superadmin.
  const roster = (over: Record<string, unknown> = {}) => ({
    collection: 'officeStaff',
    data: { uid: 'u1', role: 'accounts', collegeId: COLLEGE_A, ...over },
  })

  it('repairs an office account that has no users document at all', () => {
    const target = resolveIdentityTarget({
      hasSuperadminProfile: false,
      usersDoc: null,
      profileDoc: roster(),
      claimedCollegeId: null,
    } as IdentityLookupFacts)
    assert.deepEqual(target, { role: 'accounts', collegeId: COLLEGE_A, source: 'profile' })
  })

  it('reads operations off the roster just as it does accounts', () => {
    const target = resolveIdentityTarget({
      hasSuperadminProfile: false,
      usersDoc: null,
      profileDoc: roster({ role: 'operations' }),
      claimedCollegeId: null,
    } as IdentityLookupFacts)
    assert.equal(target.role, 'operations')
    assert.equal(target.collegeId, COLLEGE_A)
  })

  it('never mints a role the roster is not allowed to name', () => {
    // The roster's role field is read because the path holds two roles, but
    // that must not become a general "trust the document's role field" hole.
    for (const forged of ['superadmin', 'admin', 'principal', 'root', 'SUPERADMIN']) {
      const target = resolveIdentityTarget({
        hasSuperadminProfile: false,
        usersDoc: null,
        profileDoc: roster({ role: forged }),
        claimedCollegeId: null,
      } as IdentityLookupFacts)
      assert.equal(target.role, null, `${forged} must not be issued from a roster row`)
    }
  })

  it('a users document still wins over the roster, so a demotion is not undone', () => {
    const target = resolveIdentityTarget({
      hasSuperadminProfile: false,
      usersDoc: { role: 'faculty', collegeId: COLLEGE_A },
      profileDoc: roster(),
      claimedCollegeId: null,
    } as IdentityLookupFacts)
    assert.equal(target.role, 'faculty')
  })

  it('a superadmin marker is never laundered through a roster college', () => {
    const target = resolveIdentityTarget({
      hasSuperadminProfile: true,
      usersDoc: null,
      profileDoc: roster(),
      claimedCollegeId: COLLEGE_A,
    } as IdentityLookupFacts)
    assert.deepEqual(target, { role: 'superadmin', collegeId: null, source: 'superadmin' })
  })

  it('a roster with no college still falls back to the claim rather than inventing one', () => {
    const target = resolveIdentityTarget({
      hasSuperadminProfile: false,
      usersDoc: null,
      profileDoc: roster({ collegeId: undefined }),
      claimedCollegeId: COLLEGE_A,
    } as IdentityLookupFacts)
    assert.equal(target.role, 'accounts')
    assert.equal(target.collegeId, COLLEGE_A)
  })
})

describe('profileLookupAnchors — email anchor gate', () => {
  it('always offers the uid anchors', () => {
    assert.deepEqual(profileLookupAnchors('uid-1', null, false), [
      { field: 'uid', value: 'uid-1' },
      { field: 'userId', value: 'uid-1' },
    ])
  })

  it('offers the email anchor only for a verified Auth email', () => {
    // An unverified email can be registered by anyone who types it first, so
    // it must never tie a stranger's account to a staff profile.
    assert.deepEqual(profileLookupAnchors('uid-1', 'staff@college.edu', false), [
      { field: 'uid', value: 'uid-1' },
      { field: 'userId', value: 'uid-1' },
    ])
    assert.deepEqual(profileLookupAnchors('uid-1', 'staff@college.edu', true), [
      { field: 'uid', value: 'uid-1' },
      { field: 'userId', value: 'uid-1' },
      { field: 'email', value: 'staff@college.edu' },
    ])
  })

  it('never offers an email anchor without an email', () => {
    assert.equal(profileLookupAnchors('uid-1', null, true).length, 2)
  })
})

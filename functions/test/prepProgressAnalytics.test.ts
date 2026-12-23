import assert from 'node:assert/strict'
import test from 'node:test'
import { matchesDepartment, matchesFacultyCohort } from '../src/prepProgressAnalytics'

test('faculty Prep scope requires every populated cohort dimension to match', () => {
  const mapping = { branch: 'BBA', batch: '2027', semester: 3, division: 'A,B', section: '' }
  assert.equal(matchesFacultyCohort({ branch: 'BBA', batch: '2027', semester: 3, division: 'A' }, mapping), true)
  assert.equal(matchesFacultyCohort({ branch: 'BBA', batch: '2027', semester: 4, division: 'A' }, mapping), false)
  assert.equal(matchesFacultyCohort({ branch: 'BBA', batch: '2027', semester: 3, division: 'C' }, mapping), false)
  assert.equal(matchesFacultyCohort({ branch: 'BBA', batch: '2027', semester: 3 }, mapping), false)
})

test('faculty Prep scope fails closed for missing and metadata-only cohort mappings', () => {
  assert.equal(matchesFacultyCohort({ branch: 'BBA', semester: 3 }, { branch: '', batch: '', semester: 0 }), false)
  assert.equal(matchesFacultyCohort({ semester: 3 }, { branch: 'BBA', batch: '', semester: 3 }), false)
  assert.equal(matchesFacultyCohort({ branch: 'BBA' }, { branch: 'BCom', batch: '', semester: 0 }), false)
})

test('HOD Prep scope matches only the configured department', () => {
  assert.equal(matchesDepartment({ department: 'Commerce' }, 'commerce'), true)
  assert.equal(matchesDepartment({ branch: 'Commerce' }, 'Commerce'), true)
  assert.equal(matchesDepartment({ department: 'Management' }, 'Commerce'), false)
  assert.equal(matchesDepartment({ department: '' }, ''), false)
})

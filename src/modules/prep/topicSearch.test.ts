import test from 'node:test'
import assert from 'node:assert/strict'
import { loadSearchTopics } from './topicSearch'
const ids = Array.from({length:29}, (_, i) => String(i))
test('one search per subject and at most three concurrent requests', async () => {
  let active = 0, peak = 0, saved = 0
  await loadSearchTopics([...ids,...ids], async () => {
    peak = Math.max(peak, ++active)
    await Promise.resolve()
    active--
  }, () => saved++, () => false)
  assert.equal(saved,29)
  assert.equal(peak,3)
})
test('stop queue on throttling or navigation without saving failures', async () => {
  for (const status of [429,0]) {
    let calls = 0
    await loadSearchTopics(ids, async () => {
      calls++
      if (status) throw { status }
    }, assert.fail, () => !status && calls > 0)
    assert.equal(calls,status ? 3 : 1)
  }
})

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { mergeSeededIllustration } from '../src/prepIllustrationMerge'

const seed = `# Topic\n\n![Topic Diagram](topic.webp)\n\nSeed lesson body.\n\n### Reading the board\n- **Panel 1 — Read**: use the chart.\n- **Exam trap (bottom strip)**: check the units.`

describe('mergeSeededIllustration', () => {
  it('adds the image and board copy while retaining live explanation prose', () => {
    const live = '# Topic\n\nCurator-edited explanation that must survive.'
    const merged = mergeSeededIllustration(live, seed)
    assert.match(merged, /# Topic\n\n!\[Topic Diagram\]\(topic\.webp\)/)
    assert.ok(merged.includes('Curator-edited explanation that must survive.'))
    assert.ok(merged.includes('**Panel 1 — Read**: use the chart.'))
  })

  it('uses the complete seeded explanation when there is no existing prose', () => {
    assert.equal(mergeSeededIllustration('', seed), seed)
  })

  it('is idempotent when the board was already published', () => {
    const once = mergeSeededIllustration('# Topic\n\nLive body.', seed)
    assert.equal(mergeSeededIllustration(once, seed), once)
  })

  it('refuses to replace a different live board section', () => {
    const live = '# Topic\n\nLive body.\n\n### Reading the board\n- Reviewer-edited copy.'
    assert.throws(() => mergeSeededIllustration(live, seed), /refusing to overwrite/)
  })
})

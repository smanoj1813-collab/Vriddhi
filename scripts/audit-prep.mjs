// Run with node --import tsx scripts/audit-prep.mjs
import { workshops } from '../functions/src/data/appliedStudies.ts'
const ids = new Set()
for (const name of ['ba','bca','bba','bsc','mba','mca','mcom','aptitude','universalAcademicSupplement','bcom']) {
  const file = name.endsWith('Supplement') ? name : name + 'SeedData'
  const data = name === 'mca' ? {} : await import(`../functions/src/data/${file}.ts` )
  // B.Com reuses the same documents, not a separate set of IDs.
  const seen = name === 'bcom' ? new Set() : ids
  const get = suffix => Object.entries(data).find(([key]) => key.endsWith(suffix))?.[1]
  const extra = workshops[name]
  const subjects = [...(get('_SUBJECTS') ?? []), ...(extra?.subjects ?? [])]
  const buckets = { ...get('_TOPICS'), ...extra?.topics }
  const questions = [...(get('_QUESTIONS') ?? []), ...(extra?.questions ?? [])]
  const topics = Object.values(buckets).flat()
  console.log(name, subjects.length, topics.length, questions.length)
  function check(ok, id, issue) {
    if (!ok) { console.log(id, issue); process.exitCode = 1 }
  }
  for (const item of [...subjects,...topics,...questions]) {
    const id = item.subjectId ? `${item.subjectId}/${item.id}` : item.id
    check(!seen.has(id), id, 'duplicate ID'); seen.add(id)
  }
  for (const s of subjects) check(buckets[s.id]?.length === s.topicCount, s.id, 'topic count')
  for (const t of topics) {
    check(subjects.some(s => s.id === t.subjectId) && buckets[t.subjectId]?.includes(t), t.id, 'subject')
    check(t.explanationMd?.trim() && t.subtopics?.length, t.id, 'notes or outline')
    const linked = questions.filter(q => q.prepTags?.subjectId === t.subjectId && q.prepTags.topicIds?.includes(t.id))
    check(linked.length, t.id, 'no practice')
    if (['bcom', 'bca', 'bba', 'mba', 'mca'].includes(name)) check(linked.filter(q => q.status === 'approved').length >= 2, t.id, 'needs two approved questions')
    for (const id of t.featuredQuestionIds ?? []) check(linked.some(q => q.id === id), t.id, `broken feature ${id}`)
  }
  for (const q of questions) {
    const tags = q.prepTags
    check(tags?.topicIds?.length && tags.topicIds.every(id => buckets[tags.subjectId]?.some(t => t.id === id)), q.id, 'tags')
    check(q.options?.[q.correctIndex] && new Set(q.options.map(s => s.trim())).size === q.options.length && q.explanation?.trim(), q.id, 'answer or options')
  }
}

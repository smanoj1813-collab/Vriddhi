// From repository root: npx tsx scripts/audit-prep-images.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import {
  prepImageLine,
  resolvePrepMedia,
} from '../src/shared/utils/prepMedia.ts'
import { workshops } from '../functions/src/data/appliedStudies.ts'
import { universalAcademicSupplementFor } from '../functions/src/data/universalAcademicSupplement.ts'

const dir = 'src/assets/prep-images'
const files = readdirSync(dir)
  .filter((f) => f.endsWith('.webp'))
  .sort()
const renderer = readFileSync('src/modules/prep/prepPublicShared.tsx', 'utf8')
const registry = {}
const hashes = new Map()
for (const file of files) {
  const id = renderer
    .split(` from '../../assets/prep-images/${file}'`)[0]
    .split('import ')
    .pop()
  if (!id || !renderer.includes(`'${file}': ${id},`))
    throw Error(`Check image registry: ${file}`)
  registry[file] = file
  const hash = createHash('sha256')
    .update(readFileSync(`${dir}/${file}`))
    .digest('hex')
  hashes.set(hash, [...(hashes.get(hash) ?? []), file])
}
const topics = new Map()
let bundleEntries = 0
const codes = [
  'bba',
  'bcom',
  'bca',
  'bsc',
  'ba',
  'mca',
  'mba',
  'mcom',
  'aptitude',
]
for (const code of codes) {
  const base =
    code === 'mca'
      ? {}
      : await import(`../functions/src/data/${code}SeedData.ts`)
  const get = (suffix) =>
    Object.entries(base).find(([name]) => name.endsWith(suffix))?.[1]
  const bundles = [
    { subjects: get('_SUBJECTS') ?? [], topics: get('_TOPICS') },
    workshops[code],
    universalAcademicSupplementFor(code),
  ]
  for (const bundle of bundles.filter(Boolean)) {
    for (const subject of bundle.subjects) {
      for (const topic of bundle.topics[subject.id]) {
        if (code !== 'aptitude') bundleEntries++
        const key = `${subject.id}/${topic.id}`
        if (topics.has(key)) continue
        const refs = []
        for (const line of topic.explanationMd.split('\n')) {
          const match = line.trimEnd().match(prepImageLine)
          if (!match) continue
          const [, caption, src] = match
          refs.push({
            src,
            caption,
            ...resolvePrepMedia(src, registry, caption),
          })
        }
        topics.set(key, {
          key,
          subject: subject.name,
          title: topic.title,
          order: topic.order,
          subtopics: topic.subtopics ?? [],
          briefs: topic.subtopicDetails ?? [],
          programmes: code === 'aptitude' ? [code] : subject.programs,
          refs,
        })
      }
    }
  }
}
const rows = [...topics.values()]
const count = (list, status) =>
  list.filter((t) => t.refs.some((r) => r.status === status)).length
const summary = [
  '# Prep image audit',
  '',
  'Run `npx tsx scripts/audit-prep-images.mjs` from the repository root. Seed explanations only; not a live database or visual quality check. Shared topics count once overall. Aptitude is separate. No reference means assess need, not automatically create an image. One visual by default; review extras.',
  '',
  'Programme | Topics | Exact | Recovered | Held for review | Missing | No reference',
  '---|---:|---:|---:|---:|---:|---:',
]
for (const code of [...codes, 'Academic unique']) {
  const list = rows.filter((t) =>
    code === 'Academic unique'
      ? !t.programmes.includes('aptitude')
      : t.programmes.includes(code),
  )
  summary.push(
    [
      code,
      list.length,
      ...['exact', 'recovered', 'review', 'missing'].map((s) => count(list, s)),
      list.filter((t) => !t.refs.length).length,
    ].join(' | '),
  )
}
const duplicates = [...hashes.values()].filter((group) => group.length > 1)
summary.push(
  '',
  `${bundleEntries} academic bundle entries before deduplication.`,
  '',
  `${files.length} WebPs. Byte duplicates: ${duplicates.map((g) => g.join(', ')).join('; ') || 'none'}.`,
  '',
  '## Reuse across distinct topics (check academic fit)',
)
for (const file of files) {
  const matches = rows.filter((t) =>
    t.refs.some((r) => resolvePrepMedia(r.src, registry).url === file),
  )
  if (matches.length !== 1)
    summary.push(
      `- ${file}: ${matches.map((t) => t.title).join(' / ') || 'unused'}`,
    )
}
summary.push('', '## Held, missing or multiple references')
for (const t of rows)
  if (t.refs.length > 1 || t.refs.some((r) => !r.url))
    summary.push(
      `- ${t.key}: ${t.refs.map((r) => `${r.src} (${r.status})`).join(', ')}`,
    )
// A review queue, not an approval or a mandate to generate artwork.
function action(t) {
  if (t.refs.length > 1) return 'review extras'
  if (t.refs.length) return t.refs[0].url ? 'verify fit' : 'replace or omit'
  if (
    /graph|diagram|cycle|process|flow|network|tree|circuit|depreciation|algorithm|geometry|double entry|architecture|topolog|distribution|structure|normalisation/i.test(
      t.title,
    )
  )
    return 'visual candidate'
  return 'assess need'
}
summary.push(
  '',
  `No-reference topics flagged by title for visual review (including aptitude): ${rows.filter((t) => action(t) === 'visual candidate').length}. This is a heuristic, not an academic approval.`,
)
const csv = [
  [
    'programmes',
    'subject',
    'topic',
    'key',
    'references',
    'resolution',
    'action',
  ],
]
for (const t of rows)
  csv.push([
    t.programmes.join(';'),
    t.subject,
    t.title,
    t.key,
    t.refs.map((r) => r.src).join(';'),
    t.refs.map((r) => r.status).join(';'),
    action(t),
  ])
writeFileSync(
  'docs/prep-image-inventory.csv',
  csv
    .map((row) => row.map((v) => '"' + v.replaceAll('"', '""') + '"').join(','))
    .join('\n') + '\n',
)
writeFileSync('docs/prep-image-audit.md', summary.join('\n') + '\n')
console.log(summary.join('\n'))
if (count(rows, 'missing')) process.exitCode = 1

// Optional programme review: one row per topic, preserving cross-programme IDs.
for (const programme of (process.argv[2] === 'all' ? codes : process.argv.slice(2))) {
  if (!codes.includes(programme)) throw Error('Unknown programme')
  const selected = rows.filter(t => t.programmes.includes(programme))
    .sort((a,b) => a.subject.localeCompare(b.subject) || a.order-b.order)
  const lines = [`# ${programme.toUpperCase()} · seed topic review`, '',
    'Source inventory, not a verified university syllabus. Brief counts require a matching title and 20+ characters. Visual decisions require academic review.', '']
  let last = '', total = 0, complete = 0
  for (const t of selected) {
    if (last !== t.subject) lines.push(`## ${last = t.subject}`, '')
    const names = t.subtopics.map(name => name.trim())
    const filled = names.filter(name => t.briefs.some(b => b.title.trim() === name && b.briefMd?.trim().length >= 20)).length
    const flags = []
    if (!t.title.trim() || !names.length || names.includes('')) flags.push('missing title or outline')
    if (new Set(names.map(n => n.toLowerCase())).size !== names.length) flags.push('duplicate subtopic')
    total += names.length
    complete += filled
    lines.push(`### ${t.title}`, '', '`'+t.key+'`', '',
      `Briefs: ${filled}/${names.length} · ${action(t)} ${flags.join(', ')}`.trim(), '',
      ...names.map(n => '- '+n), '')
  }
  const stats = `${new Set(selected.map(t=>t.subject)).size} subjects, ${selected.length} topics, ${total} subtopics, ${complete} populated briefs.`
  console.log(programme, stats)
  lines.splice(2,0,stats,'')
  writeFileSync(`docs/prep-${programme}-review.md`, lines.join('\n'))
}

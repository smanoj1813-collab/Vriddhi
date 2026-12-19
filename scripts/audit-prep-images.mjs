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

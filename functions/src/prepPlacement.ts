// Pure read-time projection shared by the API and public viewer. No Firebase imports.
export type PrepYear = '1st-year' | '2nd-year' | 'final-year' | 'pg-first-year' | 'pg-second-year'
export interface ProgramPlacement {
  semester?: number
  yearGroup?: PrepYear
}
// A null entry explicitly keeps the resource supplementary, even for its owner.
export type ProgramPlacements = Partial<Record<string, ProgramPlacement | null>>

interface Subject extends ProgramPlacement {
  id: string
  programs: string[]
  programPlacements?: ProgramPlacements
  track?: string
  syllabusRef?: string
}

// Existing B.Com study sequence is a derived catalogue, not a university claim.
// Pin its placements independently so edits to a source programme cannot move them.
const commerce: Record<string, number> = {
  'ba-karnataka-microeconomics': 1,
  'bba-karnataka-accounting': 1,
  'ba-karnataka-business-communication': 1,
  'ba-karnataka-macroeconomics': 2,
  'bsc-karnataka-probability': 2,
  'bba-karnataka-economics': 2,
  'ba-karnataka-public-finance': 3,
  'ba-karnataka-intl-trade': 3,
  'bba-karnataka-cost-accounting': 3,
  'bba-karnataka-fin-markets': 3,
  'ba-karnataka-indian-economy': 4,
  'bsc-karnataka-applied-stats': 4,
  'bba-karnataka-business-law': 4,
  'bba-karnataka-fin-mgmt': 4,
  'bba-karnataka-mgmt-accounting': 5,
  'bba-karnataka-income-tax-1': 5,
  'bba-karnataka-gst': 6,
  'bba-karnataka-company-law': 6,
  'bba-karnataka-income-tax-2': 6,
}

export function forProgram<T extends Subject>(subject: T, program: string): T {
  if (subject.track === 'aptitude') return subject
  const code = program.trim().toLowerCase()
  const programs = subject.programs?.map(p => p.toLowerCase()) ?? []
  const pg = ['mba', 'mca', 'mcom'].includes(code)
  // In the legacy seeds the first programme owns the source metadata.
  const owner = programs[0] === code
  const explicit = subject.programPlacements?.[code]
  const placement = !programs.includes(code) ? null : explicit !== undefined ? explicit
    : owner ? subject : code === 'bcom' ? { semester: commerce[subject.id] } : null
  const sem = placement?.semester
  const result = { ...subject, degreeLevel: pg ? 'postgraduate' : 'undergraduate' }
  delete result.semester
  delete result.yearGroup
  if (!owner || explicit !== undefined) delete result.syllabusRef
  if (sem !== undefined) {
    if (Number.isInteger(sem) && sem >= 1 && sem <= (pg ? 4 : 6)) {
      result.semester = sem
      result.yearGroup = pg ? (sem <= 2 ? 'pg-first-year' : 'pg-second-year')
        : sem <= 2 ? '1st-year' : sem <= 4 ? '2nd-year' : 'final-year'
    } else delete result.syllabusRef
  } else if (placement?.yearGroup) {
    const year = placement.yearGroup
    if (pg && ['1st-year', 'pg-first-year'].includes(year)) result.yearGroup = 'pg-first-year'
    else if (pg && ['2nd-year', 'pg-second-year'].includes(year)) result.yearGroup = 'pg-second-year'
    else if (!pg && ['1st-year', '2nd-year', 'final-year'].includes(year)) result.yearGroup = year
  }
  return result
}

export function programCatalogue<T extends Subject>(subjects: T[], program: string): T[] {
  const unique = new Map<string, T>()
  for (const subject of subjects) {
    if (!unique.has(subject.id) && subject.programs?.some(p => p.toLowerCase() === program.toLowerCase())) {
      unique.set(subject.id, forProgram(subject, program))
    }
  }
  return [...unique.values()]
}

/** Validate Studio writes strictly; public reads tolerate malformed legacy rows. */
export function validPlacements(value: unknown, programs: string[]): value is ProgramPlacements {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  return Object.entries(value).every(([code, placement]) => {
    if (!programs.includes(code)) return false
    if (placement === null) return true
    if (typeof placement !== 'object' || Array.isArray(placement)) return false
    if (Object.keys(placement).some(key => key !== 'semester' && key !== 'yearGroup')) return false
    const subject: Subject = { id: '', programs, programPlacements: { [code]: placement } }
    const resolved = forProgram(subject, code)
    return !!resolved.yearGroup && (!('yearGroup' in placement) || placement.yearGroup === resolved.yearGroup)
  })
}

// Independent of study groupings. A semester on a shared subject is NOT evidence.
export interface CurriculumReview {
  university: string
  program: string
  scheme: string
  admissionYear: string
  duration: number // semesters, not years
  source: string
  authority: 'university' | 'mirror'
  status: 'partial' | 'reviewed'
  courses: Array<{
    subjectId: string
    paperCode: string
    semester: number
    locator: string
    assessment: string
    combination?: string
  }>
}

// Research record S1 in academic/research/karnataka-scheme-drafts.json.
// The first-year excerpt cannot establish duration or individual course matches.
export const mysoreLead = {
  program: 'bba', scheme: 'SEP 2024', admissionYear: '2024-25',
  source: 'https://sdmmmkmysore.in/docs/syllabus_sep_y1/B.B.A.%20UG%202024-25%20I%20YEAR.pdf',
  scope: 'Semesters 1–2 only. College mirror; official paper codes and subject matches pending.',
}

export const reviewedCurricula: CurriculumReview[] = []

export function reviewErrors(review: CurriculumReview, subjects: { id: string; programs: string[] }[]): string[] {
  const errors: string[] = []
  const year = Number(review.admissionYear.slice(0, 4))
  if (!/^20\d\d-\d\d$/.test(review.admissionYear) || (year + 1) % 100 !== Number(review.admissionYear.slice(-2))) errors.push('Invalid admission year')
  if (!review.scheme.trim() || !review.university.trim() || !Number.isInteger(review.duration) || review.duration < 1) errors.push('Incomplete scheme or duration')
  if (review.authority !== 'university' || review.status !== 'reviewed' || !review.courses.length) errors.push('Official course review pending')
  try {
    const url = new URL(review.source)
    if (url.protocol !== 'https:' || url.hostname !== 'uni-mysore.ac.in' || review.university !== 'University of Mysore') errors.push('Unrecognised university source')
  } catch { errors.push('Invalid source URL') }
  const seen = new Set<string>()
  for (const course of review.courses) {
    if (!subjects.some(s => s.id === course.subjectId && s.programs.includes(review.program))) errors.push(`Unmatched subject: ${course.subjectId}`)
    if (!course.locator.trim() || !course.assessment.trim() || !course.paperCode.trim()) errors.push('Missing source location, assessment or paper code')
    if (!Number.isInteger(course.semester) || course.semester < 1 || course.semester > review.duration) errors.push('Semester outside programme')
    const key = `${course.combination || ''}:${course.paperCode}`.toLowerCase()
    if (seen.has(key)) errors.push(`Duplicate paper: ${course.paperCode}`)
    seen.add(key)
  }
  return errors
}

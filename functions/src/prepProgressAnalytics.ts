import { getFirestore, DocumentData } from 'firebase-admin/firestore'
import { HttpsError, onCall } from 'firebase-functions/v2/https'
import { batchKeysMatch, divisionScopesOverlap } from './cohortBatch'
import { resolveAssignmentStaff } from './studentPortal'

const REGION = 'asia-south1'
const MAX_ROSTER = 1000
const READ_CHUNK = 100

type Doc = DocumentData

const clean = (value: unknown) => String(value ?? '').trim()
const fold = (value: unknown) => clean(value).toLocaleLowerCase('en-US').replace(/\s+/g, ' ')

function iso(value: unknown): string | null {
  if (value && typeof value === 'object' && 'toDate' in value) {
    try {
      const date = (value as { toDate: () => Date }).toDate()
      return Number.isNaN(date.getTime()) ? null : date.toISOString()
    } catch { return null }
  }
  const text = clean(value)
  if (!text) return null
  const date = new Date(text)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

export function matchesFacultyCohort(student: Doc, mapping: Doc): boolean {
  const branch = clean(mapping.branch)
  const studentBranch = clean(student.branch || student.department || student.program || student.programCode)
  if (branch && (!studentBranch || fold(branch) !== fold(studentBranch))) return false

  const batch = clean(mapping.batch)
  const studentBatch = clean(student.batch || student.academicYear || student.batchYear)
  if (batch && (!studentBatch || !batchKeysMatch(batch, studentBatch))) return false

  const semester = Number(mapping.semester) || 0
  const studentSemester = Number(student.semester) || 0
  if (semester && (!studentSemester || semester !== studentSemester)) return false

  const division = clean(mapping.division)
  const section = clean(mapping.section)
  if (division || section) {
    const studentDivision = clean(student.division)
    const studentSection = clean(student.section)
    if ((!studentDivision && !studentSection) || !divisionScopesOverlap(
      { division, section },
      { division: studentDivision, section: studentSection },
    )) return false
  }

  // Fail closed for broad/metadata-only faculty mappings. A mapping must name
  // at least one cohort dimension before it can expose learner progress.
  return Boolean(branch || batch || semester || division || section)
}

export function matchesDepartment(student: Doc, department: string): boolean {
  const expected = fold(department)
  if (!expected) return false
  return [student.department, student.branch, student.program, student.programCode]
    .some((value) => fold(value) === expected)
}

function parseStudentSubjectProgress(
  progress: Doc | undefined,
  subjectsById: Map<string, { name: string; topicCount: number; program: string }>,
): {
  subjects: Array<{
    subjectId: string
    subjectName: string
    program: string
    visitedTopics: number
    completedTopics: number
    totalTopics: number
    completionPct: number | null
    averageQuizPct: number | null
    lastActivity: string | null
  }>
  visitedTopics: number
  completedTopics: number
  lastActivity: string | null
} {
  const topics = progress?.topicsCompleted && typeof progress.topicsCompleted === 'object'
    ? progress.topicsCompleted as Record<string, Doc>
    : {}
  const groups = new Map<string, { visited: Set<string>; completed: Set<string>; scores: number[]; last: string | null }>()
  let visitedTopics = 0
  let completedTopics = 0
  let lastActivity: string | null = null

  for (const [topicId, raw] of Object.entries(topics)) {
    if (!raw || typeof raw !== 'object') continue
    const subjectId = clean(raw.subjectId)
    // Only count progress explicitly attributed to a currently published Prep
    // subject; legacy/unattributed topic keys are not safe for a staff report.
    if (!subjectId || !subjectsById.has(subjectId)) continue
    const visited = (Array.isArray(raw.visitedTabs) && raw.visitedTabs.length > 0) || Boolean(raw.lastVisitedAt)
    const completed = raw.completed === true
    const activity = iso(raw.lastVisitedAt || raw.quizCompletedAt)
    if (activity && (!lastActivity || activity > lastActivity)) lastActivity = activity
    if (visited) visitedTopics += 1
    if (completed) completedTopics += 1
    let group = groups.get(subjectId)
    if (!group) {
      group = { visited: new Set<string>(), completed: new Set<string>(), scores: [], last: null }
      groups.set(subjectId, group)
    }
    if (visited) group.visited.add(topicId)
    if (completed) group.completed.add(topicId)
    const total = Number(raw.quizTotal)
    const score = Number(raw.quizScore)
    if (Number.isFinite(total) && total > 0 && Number.isFinite(score) && score >= 0) {
      group.scores.push(Math.max(0, Math.min(100, (score / total) * 100)))
    }
    if (activity && (!group.last || activity > group.last)) group.last = activity
  }

  const subjectRows = [...groups.entries()].map(([subjectId, group]) => {
    const subject = subjectsById.get(subjectId)!
    const totalTopics = Math.max(0, subject.topicCount)
    return {
      subjectId,
      subjectName: subject.name,
      program: subject.program,
      visitedTopics: group.visited.size,
      completedTopics: group.completed.size,
      totalTopics,
      completionPct: totalTopics ? Math.min(100, Math.round((group.completed.size / totalTopics) * 100)) : null,
      averageQuizPct: group.scores.length ? Math.round(group.scores.reduce((sum, score) => sum + score, 0) / group.scores.length) : null,
      lastActivity: group.last,
    }
  }).sort((a, b) => a.subjectName.localeCompare(b.subjectName))

  return { subjects: subjectRows, visitedTopics, completedTopics, lastActivity }
}

export const getPrepProgressAnalytics = onCall(
  { region: REGION, memory: '512MiB', timeoutSeconds: 60, minInstances: 0, maxInstances: 10 },
  async (request) => {
    const uid = request.auth?.uid
    if (!uid) throw new HttpsError('unauthenticated', 'Authentication is required')
    const staff = await resolveAssignmentStaff(uid, request.auth?.token || {})
    const role = staff.role.toLowerCase()
    if (!['faculty', 'hod', 'admin', 'principal'].includes(role)) {
      throw new HttpsError('permission-denied', 'Faculty, HOD, or Principal access is required')
    }
    if (!staff.collegeId) throw new HttpsError('failed-precondition', 'A college-linked staff account is required')

    const db = getFirestore()
    const [userSnap, rosterSnap, subjectSnap] = await Promise.all([
      db.collection('users').doc(uid).get(),
      db.collection('students').where('collegeId', '==', staff.collegeId).limit(MAX_ROSTER + 1).get(),
      db.collection('prep_subjects').where('status', '==', 'published').limit(500).get(),
    ])
    const user = userSnap.data() || {}

    let scope: 'assigned-cohorts' | 'department' | 'college'
    let department = ''
    let facultyMappings: Doc[] = []

    if (role === 'faculty') {
      scope = 'assigned-cohorts'
      const [profileSnap, mappingsSnap] = await Promise.all([
        db.collection('faculty').where('uid', '==', uid).limit(5).get(),
        db.collection('curriculumFacultyMappings').where('collegeId', '==', staff.collegeId).limit(2000).get(),
      ])
      const aliases = new Set<string>([uid])
      let email = fold(request.auth?.token.email || user.email)
      for (const profile of profileSnap.docs) {
        const data = profile.data()
        if (clean(data.collegeId) && clean(data.collegeId) !== staff.collegeId) continue
        aliases.add(profile.id)
        if (data.facultyId) aliases.add(String(data.facultyId))
        if (!email && data.email) email = fold(data.email)
      }
      facultyMappings = mappingsSnap.docs
        .map((doc) => doc.data())
        .filter((mapping) => {
          const status = fold(mapping.status)
          if (status && status !== 'active') return false
          return aliases.has(clean(mapping.facultyId)) || (email && fold(mapping.facultyEmail) === email)
        })
        .filter((mapping) => [mapping.branch, mapping.batch, mapping.semester, mapping.division, mapping.section]
          .some((value) => clean(value) && Number(value) !== 0))
      if (facultyMappings.length === 0) {
        throw new HttpsError('failed-precondition', 'No active assigned cohort mapping was found for this faculty account.')
      }
    } else if (role === 'hod' || role === 'admin') {
      scope = 'department'
      const profileCollection = role === 'admin' ? 'admins' : 'hods'
      const [directProfile, profileQuery] = await Promise.all([
        db.collection(profileCollection).doc(uid).get(),
        db.collection(profileCollection).where('uid', '==', uid).limit(2).get(),
      ])
      const profile = directProfile.data() || profileQuery.docs[0]?.data() || {}
      department = clean(user.department || user.branch || profile.department || profile.branch || profile.departmentName)
      if (!department) throw new HttpsError('failed-precondition', 'A department must be set on the HOD profile before progress can be shown.')
    } else {
      scope = 'college'
    }

    const rosterDocs = rosterSnap.docs.slice(0, MAX_ROSTER).filter((doc) => {
      const student = doc.data()
      // Only authenticated, institution-linked students are in this report.
      if (!clean(student.userId || student.uid || student.authUid)) return false
      if (role === 'faculty') return facultyMappings.some((mapping) => matchesFacultyCohort(student, mapping))
      if (scope === 'department') return matchesDepartment(student, department)
      return true
    })

    const linked = rosterDocs.map((doc) => {
      const student = doc.data()
      return {
        studentId: doc.id,
        uid: clean(student.userId || student.uid || student.authUid),
        name: clean(student.name || student.fullName) || 'Student',
        regNo: clean(student.regNo || student.registrationNumber || student.rollNo),
        program: clean(student.program || student.course || student.branch),
        department: clean(student.department || student.branch),
        batch: clean(student.batch || student.academicYear),
        semester: Number(student.semester) || 0,
        division: clean(student.division || student.section),
      }
    })

    const subjectsById = new Map<string, { name: string; topicCount: number; program: string }>()
    for (const doc of subjectSnap.docs) {
      const data = doc.data()
      subjectsById.set(doc.id, {
        name: clean(data.name) || doc.id,
        topicCount: Math.max(0, Number(data.topicCount) || 0),
        program: Array.isArray(data.programs) ? data.programs.map(String).join(', ') : '',
      })
    }

    const progressByUid = new Map<string, Doc>()
    for (let start = 0; start < linked.length; start += READ_CHUNK) {
      const chunk = linked.slice(start, start + READ_CHUNK)
      const docs = await db.getAll(...chunk.map((student) => db.collection('prep_progress').doc(student.uid)))
      docs.forEach((doc) => { if (doc.exists) progressByUid.set(doc.id, doc.data() || {}) })
    }

    const students = linked.map((student) => {
      const progress = parseStudentSubjectProgress(progressByUid.get(student.uid), subjectsById)
      return {
        id: student.studentId,
        name: student.name,
        regNo: student.regNo,
        program: student.program,
        department: student.department,
        batch: student.batch,
        semester: student.semester,
        division: student.division,
        subjects: progress.subjects,
        topicsVisited: progress.visitedTopics,
        topicsCompleted: progress.completedTopics,
        lastActivity: progress.lastActivity,
      }
    }).sort((a, b) => (b.lastActivity || '').localeCompare(a.lastActivity || '') || a.name.localeCompare(b.name))

    const subjectProgress = new Map<string, { visited: number; completed: number; total: number; learners: Set<string> }>()
    let completionPctSum = 0
    let completionPctCount = 0
    students.forEach((student) => student.subjects.forEach((subject) => {
      let row = subjectProgress.get(subject.subjectId)
      if (!row) {
        row = { visited: 0, completed: 0, total: subject.totalTopics, learners: new Set<string>() }
        subjectProgress.set(subject.subjectId, row)
      }
      row.visited += subject.visitedTopics
      row.completed += subject.completedTopics
      row.learners.add(student.id)
      if (subject.completionPct !== null) {
        completionPctSum += subject.completionPct
        completionPctCount += 1
      }
    }))

    const subjects = [...subjectProgress.entries()].map(([subjectId, row]) => ({
      subjectId,
      subjectName: subjectsById.get(subjectId)?.name || subjectId,
      learners: row.learners.size,
      visitedTopics: row.visited,
      completedTopics: row.completed,
      totalTopics: row.total,
      averageCompletionPct: row.total ? Math.min(100, Math.round((row.completed / (row.learners.size * row.total)) * 100)) : null,
    })).sort((a, b) => a.subjectName.localeCompare(b.subjectName))

    const activeStudents = students.filter((student) => student.topicsVisited > 0).length
    return {
      collegeId: staff.collegeId,
      scope,
      department: scope === 'department' ? department : null,
      generatedAt: new Date().toISOString(),
      rosterSize: students.length,
      rosterTruncated: rosterSnap.size > MAX_ROSTER,
      activeStudents,
      notStartedStudents: students.length - activeStudents,
      topicsVisited: students.reduce((sum, student) => sum + student.topicsVisited, 0),
      topicsCompleted: students.reduce((sum, student) => sum + student.topicsCompleted, 0),
      averageStartedSubjectCompletionPct: completionPctCount ? Math.round(completionPctSum / completionPctCount) : null,
      subjects,
      students,
    }
  },
)

import { httpsCallable } from 'firebase/functions'
import { functions } from '@/Firebase/data'

export interface PrepStudentSubjectProgress {
  subjectId: string
  subjectName: string
  program: string
  visitedTopics: number
  completedTopics: number
  totalTopics: number
  completionPct: number | null
  averageQuizPct: number | null
  lastActivity: string | null
}

export interface PrepStudentProgressRow {
  id: string
  name: string
  regNo: string
  program: string
  department: string
  batch: string
  semester: number
  division: string
  subjects: PrepStudentSubjectProgress[]
  topicsVisited: number
  topicsCompleted: number
  lastActivity: string | null
}

export interface PrepProgressSubjectRollup {
  subjectId: string
  subjectName: string
  learners: number
  visitedTopics: number
  completedTopics: number
  totalTopics: number
  averageCompletionPct: number | null
}

export interface PrepProgressReport {
  collegeId: string
  scope: 'assigned-cohorts' | 'department' | 'college'
  department: string | null
  generatedAt: string
  rosterSize: number
  rosterTruncated: boolean
  activeStudents: number
  notStartedStudents: number
  topicsVisited: number
  topicsCompleted: number
  averageStartedSubjectCompletionPct: number | null
  subjects: PrepProgressSubjectRollup[]
  students: PrepStudentProgressRow[]
}

const callable = httpsCallable<Record<string, never>, PrepProgressReport>(functions, 'getPrepProgressAnalytics')

export async function getPrepProgressAnalytics(): Promise<PrepProgressReport> {
  try {
    const response = await callable({})
    return response.data
  } catch (error) {
    const code = String((error as { code?: string } | null)?.code || '')
    if (code.includes('unauthenticated')) throw new Error('Your session expired. Sign in again to view Prep progress.')
    if (code.includes('permission-denied')) throw new Error('You are not authorized to view this Prep progress scope.')
    if (code.includes('failed-precondition')) throw new Error((error as { message?: string } | null)?.message || 'Your staff or course assignment needs to be linked before progress can be shown.')
    throw new Error((error as { message?: string } | null)?.message || 'Prep progress could not be loaded.')
  }
}

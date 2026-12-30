import { errorCode, errorMessage } from '@/shared/utils/errors';
import { useState, useMemo, useRef, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../../auth/context/AuthContext'
import { db } from '@/Firebase/data'
import {
  collection, query, where, getDocs, limit
} from 'firebase/firestore'
import {
  Search, User, BookOpen, TrendingUp, Award,
  AlertTriangle, Calendar, FileText, ChevronRight, Download,
  Filter, BarChart3, Users, GraduationCap, Target,
  FileSpreadsheet, Printer, Loader2, Eye
} from 'lucide-react'
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, PieChart, Pie, Cell
} from 'recharts'
import type { StudentIndex } from '@/types/students'
import { getStudentIndex, listStudentIndex } from '@/api/studentIndexApi'
import type { Assessment, Student } from './view360Helpers';

export function useCollegeStudents360(
  collegeId: string | undefined,
  userRole: string | undefined,
  userDepartment: string | undefined,
  userId: string | undefined
) {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!collegeId) {
      setLoading(false)
      setError('No college ID found. Please check your account settings.')
      return
    }

    let cancelled = false
    let timeoutId: ReturnType<typeof setTimeout>

    async function fetchData() {
      try {
        setLoading(true)
        setError(null)
        console.log('[360View] Fetching students for collegeId:', collegeId, 'role:', userRole, 'dept:', userDepartment)

        timeoutId = setTimeout(() => {
          if (!cancelled) {
            setLoading(false)
            setError('Request timed out. The database query is taking too long.')
          }
        }, 15000)

        const isAdmin = userRole === 'admin' || userRole === 'hod' || userRole === 'superadmin'

        let q
        if (isAdmin) {
          // Admin/HOD/SuperAdmin: fetch all students in college
          q = query(
            collection(db, 'students'),
            where('collegeId', '==', collegeId)
          )
        } else if (userDepartment) {
          // Faculty: fetch only students in their department
          q = query(
            collection(db, 'students'),
            where('collegeId', '==', collegeId),
            where('department', '==', userDepartment)
          )
        } else {
          // Fallback: fetch by college only, then filter client-side by mentor
          q = query(
            collection(db, 'students'),
            where('collegeId', '==', collegeId),
            limit(200)
          )
        }

        const snap = await getDocs(q)
        clearTimeout(timeoutId)
        if (cancelled) return

        console.log('[360View] Found', snap.size, 'raw students')

        const studentData: Student[] = []

        for (const docSnap of snap.docs) {
          const d = docSnap.data()

          // Skip if faculty and student doesn't belong to this faculty
          if (!isAdmin && userDepartment && d.department !== userDepartment) {
            continue
          }

          let assessments: Assessment[] = []
          try {
            const assessQuery = query(collection(db, 'students', docSnap.id, 'assessments'))
            const assessSnap = await getDocs(assessQuery)
            assessments = assessSnap.docs.map(a => {
              const ad = a.data()
              return {
                name: ad.name || ad.title || '',
                score: ad.score || ad.marks || 0,
                date: ad.date || ad.createdAt || '',
                rank: ad.rank || 0,
                subject: ad.subject || ad.topic || '',
              }
            })
          } catch (e) {
            console.log('[360View] No assessments for student', docSnap.id)
          }

          const strengths: string[] = d.strengths || d.skills || []
          const weaknesses: string[] = d.weaknesses || d.areasToImprove || []

          const attendance = d.attendance || d.attendancePercentage || 0
          const avgScore = d.avgScore || d.cgpa || d.percentage || 0
          let status: Student['status'] = 'active'
          if (attendance < 60 || avgScore < 40) status = 'critical'
          else if (attendance < 75 || avgScore < 60) status = 'warning'

          studentData.push({
            id: docSnap.id,
            name: d.name || '',
            regNo: d.regNo || d.registrationNumber || d.enrollmentNumber || '',
            course: d.course || d.department || '',
            batch: d.batch || d.academicYear || '',
            division: d.division || d.section || '',
            mentor: d.mentor || d.mentorName || '',
            attendance,
            avgScore,
            status,
            strengths,
            weaknesses,
            assessments,
          })
        }

        if (!cancelled) {
          setStudents(studentData)
          setLoading(false)
          console.log('[360View] Loaded', studentData.length, 'students (after filtering)')
        }
      } catch (err) {
        clearTimeout(timeoutId)
        console.error('360 View fetch error:', err)
        if (!cancelled) {
          setLoading(false)
          if (errorCode(err) === 'failed-precondition') {
            setError(
              'Firestore index missing! A composite index is required. ' +
              'Go to Firebase Console > Firestore Database > Indexes and create an index for: ' +
              'Collection: students, Fields: collegeId (Ascending), department (Ascending).'
            )
          } else if (errorCode(err) === 'permission-denied') {
            setError('Permission denied. You do not have access to view student data.')
          } else {
            setError(errorMessage(err) === 'Unknown error' ? 'Failed to load student data. Please try again.' : errorMessage(err))
          }
        }
      }
    }

    fetchData()
    return () => {
      cancelled = true
      clearTimeout(timeoutId)
    }
  }, [collegeId, userRole, userDepartment, userId])

  return { students, loading, error }
}

// ─── Components ─────────────────────────────────────────

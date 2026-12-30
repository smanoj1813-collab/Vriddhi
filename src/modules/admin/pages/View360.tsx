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
import { COLORS, generateCSV, printToPDF, type Student } from './view360Helpers';
import { useCollegeStudents360 } from './useCollegeStudents360';
import { DownloadMenu, MetricCard } from './View360Parts';
import { StudentDetailView } from './View360StudentDetail';

export default function View360() {
  const { user } = useAuth()
  const collegeId = user?.collegeId
  const userRole = user?.role
  const userDepartment = user?.department
  const userId = user?.id

  const { students: allStudents, loading, error } = useCollegeStudents360(collegeId, userRole, userDepartment, userId)

  const [searchRegNo, setSearchRegNo] = useState('')
  const [activeTab, setActiveTab] = useState('institute')
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)

  // Deep link — /admin/view360?student=<id> opens that student's profile.
  // The drill-down pages (Grade Records and friends) link their student rows
  // here so every route ends at the same 360° student view.
  const [searchParams] = useSearchParams()
  const deepLinkedStudentId = searchParams.get('student')
  useEffect(() => {
    if (!deepLinkedStudentId || selectedStudent) return
    const match = allStudents.find((s) => s.id === deepLinkedStudentId)
    if (match) setSelectedStudent(match)
  }, [deepLinkedStudentId, allStudents, selectedStudent])

  const [filterCourse, setFilterCourse] = useState('all')
  const [filterBatch, setFilterBatch] = useState('all')
  const [filterDivision, setFilterDivision] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')

  const isFaculty = userRole === 'faculty'
  const isAdmin = userRole === 'admin' || userRole === 'hod' || userRole === 'superadmin'

  const filteredStudents = useMemo(() => {
    return allStudents.filter(s => {
      if (filterCourse !== 'all' && s.course !== filterCourse) return false
      if (filterBatch !== 'all' && s.batch !== filterBatch) return false
      if (filterDivision !== 'all' && s.division !== filterDivision) return false
      if (filterStatus !== 'all' && s.status !== filterStatus) return false
      if (searchRegNo && !s.regNo.toLowerCase().includes(searchRegNo.toLowerCase()) && !s.name.toLowerCase().includes(searchRegNo.toLowerCase())) return false
      return true
    })
  }, [allStudents, filterCourse, filterBatch, filterDivision, filterStatus, searchRegNo])

  const analytics = useMemo(() => {
    const students = filteredStudents
    const total = students.length
    if (total === 0) return null

    const courseStats: Record<string, { count: number; avgScore: number; avgAttendance: number; strengths: Record<string, number> }> = {}
    const batchStats: Record<string, { count: number; avgScore: number; avgAttendance: number }> = {}

    students.forEach(s => {
      if (!courseStats[s.course]) courseStats[s.course] = { count: 0, avgScore: 0, avgAttendance: 0, strengths: {} }
      courseStats[s.course].count++
      courseStats[s.course].avgScore += s.avgScore
      courseStats[s.course].avgAttendance += s.attendance
      s.strengths.forEach(st => {
        courseStats[s.course].strengths[st] = (courseStats[s.course].strengths[st] || 0) + 1
      })

      if (!batchStats[s.batch]) batchStats[s.batch] = { count: 0, avgScore: 0, avgAttendance: 0 }
      batchStats[s.batch].count++
      batchStats[s.batch].avgScore += s.avgScore
      batchStats[s.batch].avgAttendance += s.attendance
    })

    Object.keys(courseStats).forEach(c => {
      courseStats[c].avgScore = Math.round(courseStats[c].avgScore / courseStats[c].count * 10) / 10
      courseStats[c].avgAttendance = Math.round(courseStats[c].avgAttendance / courseStats[c].count * 10) / 10
    })
    Object.keys(batchStats).forEach(b => {
      batchStats[b].avgScore = Math.round(batchStats[b].avgScore / batchStats[b].count * 10) / 10
      batchStats[b].avgAttendance = Math.round(batchStats[b].avgAttendance / batchStats[b].count * 10) / 10
    })

    const courseStrengths: Record<string, string[]> = {}
    Object.entries(courseStats).forEach(([course, stats]) => {
      courseStrengths[course] = Object.entries(stats.strengths)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name]) => name)
    })

    const statusDist = [
      { name: 'Active', value: students.filter(s => s.status === 'active').length, color: '#22c55e' },
      { name: 'Warning', value: students.filter(s => s.status === 'warning').length, color: '#f59e0b' },
      { name: 'Critical', value: students.filter(s => s.status === 'critical').length, color: '#ef4444' },
    ].filter(s => s.value > 0)

    const scoreDist = [
      { range: '90-100', count: students.filter(s => s.avgScore >= 90).length },
      { range: '80-89', count: students.filter(s => s.avgScore >= 80 && s.avgScore < 90).length },
      { range: '70-79', count: students.filter(s => s.avgScore >= 70 && s.avgScore < 80).length },
      { range: '60-69', count: students.filter(s => s.avgScore >= 60 && s.avgScore < 70).length },
      { range: 'Below 60', count: students.filter(s => s.avgScore < 60).length },
    ]

    const batchTrend = Object.entries(batchStats).map(([batch, stats]) => ({
      batch,
      score: stats.avgScore,
      attendance: stats.avgAttendance,
    })).sort((a, b) => b.batch.localeCompare(a.batch))

    const topPerformers = [...students].sort((a, b) => b.avgScore - a.avgScore).slice(0, 5)
    const atRiskStudents = students.filter(s => s.status === 'warning' || s.status === 'critical').sort((a, b) => a.avgScore - b.avgScore)

    return {
      total,
      courseStats,
      batchStats,
      courseStrengths,
      statusDist,
      scoreDist,
      batchTrend,
      topPerformers,
      atRiskStudents,
      overallAvg: Math.round(students.reduce((a, b) => a + b.avgScore, 0) / total * 10) / 10,
      overallAttendance: Math.round(students.reduce((a, b) => a + b.attendance, 0) / total * 10) / 10,
      passRate: Math.round(students.filter(s => s.avgScore >= 40).length / total * 1000) / 10,
    }
  }, [filteredStudents])

  const exportInstituteCSV = () => {
    if (!analytics) return
    const data = Object.entries(analytics.courseStats).map(([course, stats]) => ({
      Course: course,
      'Total Students': stats.count,
      'Average Score': stats.avgScore + '%',
      'Average Attendance': stats.avgAttendance + '%',
      'Top Strengths': analytics.courseStrengths[course]?.join(', ') || '',
    }))
    generateCSV(data, `institute-analytics-${filterCourse}-${filterBatch}`)
  }

  const exportStudentsCSV = () => {
    const data = filteredStudents.map(s => ({
      Name: s.name,
      'Reg No': s.regNo,
      Course: s.course,
      Batch: s.batch,
      Division: s.division,
      Mentor: s.mentor,
      Attendance: s.attendance + '%',
      'Avg Score': s.avgScore + '%',
      Status: s.status,
      Strengths: s.strengths.join(', '),
      Weaknesses: s.weaknesses.join(', '),
    }))
    generateCSV(data, `students-list-${filterCourse}-${filterBatch}`)
  }

  const tabs = [
    { id: 'institute', label: 'Institute Overview', icon: BarChart3 },
    { id: 'students', label: 'Student Details', icon: Users },
  ]

  if (loading) {
    return (
      <div className="min-h-full p-6 flex flex-col items-center justify-center gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 dark:border-teal-400" />
        <p className="text-sm text-vriddhi-muted">Loading student data...</p>
        <p className="text-xs text-vriddhi-muted">College ID: {collegeId || 'Not found'}</p>
        {isFaculty && <p className="text-xs text-vriddhi-muted">Department: {userDepartment || 'Not assigned'}</p>}
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-full p-6 flex flex-col items-center justify-center gap-4">
        <AlertTriangle size={48} className="text-red-600 dark:text-red-400" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Failed to Load Data</h2>
        <p className="text-sm text-vriddhi-muted text-center max-w-md">{error}</p>
        {collegeId && <p className="text-xs text-vriddhi-muted">College ID: {collegeId}</p>}
        <button 
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-vriddhi-accent text-slate-900 dark:text-white rounded-lg text-sm hover:bg-vriddhi-accent/80 transition-colors"
        >
          Retry
        </button>
      </div>
    )
  }

  if (selectedStudent) {
    return <StudentDetailView student={selectedStudent} onBack={() => setSelectedStudent(null)} allStudents={filteredStudents} />
  }

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
        <div>
          <h1 className="section-title mb-1">
            {isFaculty ? `${userDepartment || 'Department'} 360° View` : '360° Student View'}
          </h1>
          <p className="text-vriddhi-muted">
            {isFaculty 
              ? `Viewing students assigned to your department (${allStudents.length} students)` 
              : 'Comprehensive institute analytics and student profiles'}
          </p>
        </div>
        <DownloadMenu
          onCSV={activeTab === 'institute' ? exportInstituteCSV : exportStudentsCSV}
          onPDF={() => printToPDF(activeTab === 'institute' ? 'Institute Analytics Report' : 'Student Details Report')}
        />
      </div>

      <div className="glass-card p-4 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Filter size={16} className="text-vriddhi-accent" />
          <span className="text-sm font-medium text-slate-900 dark:text-white">Filters</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-vriddhi-muted" />
            <input
              type="text"
              placeholder="Search reg no or name..."
              value={searchRegNo}
              onChange={(e) => setSearchRegNo(e.target.value)}
              className="input-field pl-9 text-sm"
            />
          </div>
          <select value={filterCourse} onChange={(e) => setFilterCourse(e.target.value)} className="input-field text-sm">
            <option value="all">All Courses</option>
            {[...new Set(allStudents.map(s => s.course))].filter(Boolean).map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={filterBatch} onChange={(e) => setFilterBatch(e.target.value)} className="input-field text-sm">
            <option value="all">All Batches</option>
            {[...new Set(allStudents.map(s => s.batch))].filter(Boolean).map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          <select value={filterDivision} onChange={(e) => setFilterDivision(e.target.value)} className="input-field text-sm">
            <option value="all">All Divisions</option>
            {[...new Set(allStudents.map(s => s.division))].filter(Boolean).map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input-field text-sm">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="warning">Warning</option>
            <option value="critical">Critical</option>
          </select>
        </div>
        {(filterCourse !== 'all' || filterBatch !== 'all' || filterDivision !== 'all' || filterStatus !== 'all' || searchRegNo) && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-vriddhi-border">
            <span className="text-xs text-vriddhi-muted">Active filters:</span>
            {filterCourse !== 'all' && <span className="px-2 py-1 bg-vriddhi-accent/20 text-vriddhi-accent rounded text-xs">{filterCourse}</span>}
            {filterBatch !== 'all' && <span className="px-2 py-1 bg-vriddhi-accent/20 text-vriddhi-accent rounded text-xs">Batch {filterBatch}</span>}
            {filterDivision !== 'all' && <span className="px-2 py-1 bg-vriddhi-accent/20 text-vriddhi-accent rounded text-xs">Div {filterDivision}</span>}
            {filterStatus !== 'all' && <span className="px-2 py-1 bg-vriddhi-accent/20 text-vriddhi-accent rounded text-xs capitalize">{filterStatus}</span>}
            {searchRegNo && <span className="px-2 py-1 bg-vriddhi-accent/20 text-vriddhi-accent rounded text-xs">Search: {searchRegNo}</span>}
            <button 
              onClick={() => { setFilterCourse('all'); setFilterBatch('all'); setFilterDivision('all'); setFilterStatus('all'); setSearchRegNo('') }}
              className="text-xs text-red-600 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 ml-auto"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {tabs.map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium text-sm whitespace-nowrap transition-all
                ${activeTab === tab.id ? 'bg-vriddhi-accent text-white' : 'bg-vriddhi-card text-vriddhi-muted hover:text-slate-900 dark:text-white hover:bg-vriddhi-border/50'}`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {activeTab === 'institute' && analytics && (
        <div id="analytics-content" className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <MetricCard label="Total Students" value={analytics.total.toString()} />
            <MetricCard label="Overall Average" value={analytics.overallAvg + '%'} color="text-vriddhi-accent" />
            <MetricCard label="Avg Attendance" value={analytics.overallAttendance + '%'} color="text-emerald-600 dark:text-emerald-400" />
            <MetricCard label="Pass Rate" value={analytics.passRate + '%'} color="text-amber-600 dark:text-amber-400" />
          </div>

          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <GraduationCap size={20} className="text-vriddhi-accent" />
                Course-wise Performance
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-vriddhi-border">
                    <th className="table-header">Course</th>
                    <th className="table-header">Students</th>
                    <th className="table-header">Avg Score</th>
                    <th className="table-header">Avg Attendance</th>
                    <th className="table-header">Top Strengths</th>
                    <th className="table-header">Performance</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(analytics.courseStats).map(([course, stats]) => (
                    <tr key={course} className="hover:bg-white/5 transition-colors">
                      <td className="table-cell font-semibold text-slate-900 dark:text-white">{course}</td>
                      <td className="table-cell">{stats.count}</td>
                      <td className="table-cell">
                        <span className={`font-semibold ${stats.avgScore >= 80 ? 'text-green-600 dark:text-green-400' : stats.avgScore >= 60 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400'}`}>
                          {stats.avgScore}%
                        </span>
                      </td>
                      <td className="table-cell">{stats.avgAttendance}%</td>
                      <td className="table-cell">
                        <div className="flex flex-wrap gap-1">
                          {analytics.courseStrengths[course]?.map((s, i) => (
                            <span key={i} className="px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-green-400 rounded text-xs">{s}</span>
                          )) || '-'}
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="w-24 h-2 bg-vriddhi-dark rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${stats.avgScore >= 80 ? 'bg-green-500' : stats.avgScore >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                            style={{ width: `${Math.min(stats.avgScore, 100)}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <TrendingUp size={20} className="text-vriddhi-accent" />
                Batch-wise Performance Trend
              </h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={analytics.batchTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="batch" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }}
                    formatter={(value) => [`${value}%`, '']}
                  />
                  <Bar dataKey="score" fill="#6366f1" radius={[4, 4, 0, 0]} name="Avg Score" />
                  <Bar dataKey="attendance" fill="#22c55e" radius={[4, 4, 0, 0]} name="Attendance" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <Target size={20} className="text-vriddhi-accent" />
                Score Distribution
              </h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={analytics.scoreDist}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="count"
                  >
                    {analytics.scoreDist.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap justify-center gap-3 mt-2">
                {analytics.scoreDist.map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="text-xs text-vriddhi-muted">{item.range}: {item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Student Status Distribution</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {analytics.statusDist.map((status) => (
                <div key={status.name} className="p-4 rounded-xl bg-vriddhi-dark/50 text-center">
                  <p className="text-3xl font-bold" style={{ color: status.color }}>{status.value}</p>
                  <p className="text-sm text-vriddhi-muted mt-1">{status.name}</p>
                  <p className="text-xs text-vriddhi-muted mt-1">
                    {analytics.total > 0 ? ((status.value / analytics.total) * 100).toFixed(1) : 0}% of total
                  </p>
                </div>
              ))}
            </div>
          </div>

          {analytics.atRiskStudents.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <AlertTriangle size={20} className="text-red-600 dark:text-red-400" />
                Students Needing Attention ({analytics.atRiskStudents.length})
              </h3>
              <div className="space-y-3">
                {analytics.atRiskStudents.map(student => (
                  <div 
                    key={student.id} 
                    className="flex items-center gap-4 p-4 rounded-xl bg-red-500/5 border border-red-500/20 hover:bg-red-500/10 transition-colors cursor-pointer"
                    onClick={() => setSelectedStudent(student)}
                  >
                    <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center text-red-600 dark:text-red-400 font-bold">
                      {student.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{student.name}</p>
                      <p className="text-xs text-vriddhi-muted">{student.regNo} · {student.course} · Batch {student.batch}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-red-600 dark:text-red-400">{student.avgScore}%</p>
                      <p className="text-xs text-vriddhi-muted">{student.attendance}% attendance</p>
                    </div>
                    <ChevronRight size={16} className="text-vriddhi-muted" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'students' && (
        <div id="analytics-content" className="space-y-6">
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-vriddhi-border">
                    <th className="table-header">STUDENT</th>
                    <th className="table-header">REG NO</th>
                    <th className="table-header">COURSE/BATCH</th>
                    <th className="table-header">DIVISION</th>
                    <th className="table-header">MENTOR</th>
                    <th className="table-header">ATTENDANCE</th>
                    <th className="table-header">AVG SCORE</th>
                    <th className="table-header">STATUS</th>
                    <th className="table-header">ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-white/5 transition-colors">
                      <td className="table-cell">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-vriddhi-accent/20 flex items-center justify-center text-vriddhi-accent font-bold">
                            {student.name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900 dark:text-white">{student.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell font-mono text-sm">{student.regNo}</td>
                      <td className="table-cell">
                        <span className="text-vriddhi-accent">{student.course}</span>
                        <span className="text-vriddhi-muted text-xs block">Batch {student.batch}</span>
                      </td>
                      <td className="table-cell">{student.division}</td>
                      <td className="table-cell text-sm">{student.mentor}</td>
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-vriddhi-dark rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${student.attendance >= 90 ? 'bg-green-500' : student.attendance >= 75 ? 'bg-amber-500' : 'bg-red-500'}`}
                              style={{ width: `${student.attendance}%` }}
                            />
                          </div>
                          <span className="text-xs">{student.attendance}%</span>
                        </div>
                      </td>
                      <td className="table-cell">
                        <span className={`font-semibold ${student.avgScore >= 80 ? 'text-green-600 dark:text-green-400' : student.avgScore >= 60 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400'}`}>
                          {student.avgScore}%
                        </span>
                      </td>
                      <td className="table-cell">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize
                          ${student.status === 'active' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-green-400' : 
                            student.status === 'warning' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-400' : 
                            'bg-red-500/20 text-red-600 dark:text-red-400'}`}>
                          {student.status}
                        </span>
                      </td>
                      <td className="table-cell">
                        <button
                          onClick={() => setSelectedStudent(student)}
                          className="px-3 py-1.5 bg-vriddhi-accent/20 text-vriddhi-accent rounded-lg text-xs font-medium hover:bg-vriddhi-accent/30 transition-colors"
                        >
                          View 360°
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredStudents.length === 0 && (
              <div className="text-center py-12 text-vriddhi-muted">
                <Search size={48} className="mx-auto mb-4 opacity-50" />
                <p>No students found matching your criteria</p>
              </div>
            )}
          </div>

          {analytics && analytics.topPerformers.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <Award size={20} className="text-amber-600 dark:text-amber-400" />
                Top Performers
              </h3>
              <div className="space-y-3">
                {analytics.topPerformers.map((student, i) => (
                  <div 
                    key={student.id} 
                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-500/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                    onClick={() => setSelectedStudent(student)}
                  >
                    <div className={`
                      w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
                      ${i === 0 ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-400' : 
                        i === 1 ? 'bg-slate-400/20 text-slate-500 dark:text-slate-400' : 
                        i === 2 ? 'bg-orange-600/20 text-orange-600 dark:text-orange-400' : 'bg-vriddhi-border/50 text-vriddhi-muted'}
                    `}>
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{student.name}</p>
                      <p className="text-xs text-vriddhi-muted">{student.regNo} · {student.course}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{student.avgScore}%</p>
                    </div>
                    <ChevronRight size={16} className="text-vriddhi-muted" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'institute' && !analytics && (
        <div className="text-center py-20 text-vriddhi-muted">
          <Filter size={64} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg">No data available</p>
          <p className="text-sm mt-2">
            {allStudents.length === 0 
              ? `No students found${isFaculty ? ' for your department' : ''}. Please check your Firestore data.` 
              : "Try adjusting your filter criteria"}
          </p>
          {allStudents.length === 0 && (
            <div className="mt-4 p-4 bg-vriddhi-card rounded-xl text-left max-w-lg mx-auto space-y-1">
              <p className="text-xs text-vriddhi-muted font-semibold">Debug Info:</p>
              <p className="text-xs text-vriddhi-muted">College ID: {collegeId || 'Not found'}</p>
              <p className="text-xs text-vriddhi-muted">User Role: {userRole || 'Unknown'}</p>
              <p className="text-xs text-vriddhi-muted">Department: {userDepartment || 'Not set'}</p>
              <p className="text-xs text-vriddhi-muted">Total Students in DB: {allStudents.length}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Student Detail View ─────────────────────────────────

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

export function StudentDetailView({ student, onBack, allStudents }: { student: Student; onBack: () => void; allStudents: Student[] }) {
  const [activeDetailTab, setActiveDetailTab] = useState('overview')

  const detailTabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'academics', label: 'Academics', icon: BookOpen },
    { id: 'insights', label: 'AI Insights', icon: TrendingUp },
  ]

  const radarData = [
    { subject: 'Academics', A: student.avgScore, fullMark: 100 },
    { subject: 'Attendance', A: student.attendance, fullMark: 100 },
    { subject: 'Participation', A: Math.min(student.avgScore + 5, 100), fullMark: 100 },
    { subject: 'Consistency', A: student.attendance > 90 ? 95 : student.attendance > 75 ? 80 : 60, fullMark: 100 },
    { subject: 'Growth', A: student.avgScore > 85 ? 90 : 70, fullMark: 100 },
    { subject: 'Engagement', A: student.status === 'active' ? 92 : 65, fullMark: 100 },
  ]

  const courseStudents = allStudents.filter(s => s.course === student.course).sort((a, b) => b.avgScore - a.avgScore)
  const classRank = courseStudents.findIndex(s => s.id === student.id) + 1

  return (
    <div className="page-container">
      <button onClick={onBack} className="flex items-center gap-2 text-vriddhi-muted hover:text-slate-900 dark:text-white transition-colors mb-6">
        <ChevronRight size={16} className="rotate-180" />
        Back to {student.course} Students
      </button>

      <div className="glass-card p-6 mb-6">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="w-24 h-24 rounded-2xl bg-vriddhi-accent/20 flex items-center justify-center text-4xl font-bold text-vriddhi-accent border-2 border-vriddhi-accent/30">
            {student.name.charAt(0)}
          </div>
          <div className="flex-1">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">{student.name}</h2>
            <div className="flex flex-wrap gap-4 mt-3 text-sm text-vriddhi-muted">
              <span className="flex items-center gap-1.5"><User size={16} /> {student.regNo}</span>
              <span className="flex items-center gap-1.5"><BookOpen size={16} /> {student.course} · Div {student.division}</span>
              <span className="flex items-center gap-1.5"><Calendar size={16} /> Batch {student.batch}</span>
              <span className="flex items-center gap-1.5"><Award size={16} /> {student.mentor}</span>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="text-center p-5 rounded-xl bg-green-500/10 border border-green-500/20">
              <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{student.attendance}%</p>
              <p className="text-xs text-green-400/70 mt-1">Attendance</p>
            </div>
            <div className="text-center p-5 rounded-xl bg-vriddhi-accent/10 border border-vriddhi-accent/20">
              <p className="text-3xl font-bold text-vriddhi-accent">{student.avgScore}%</p>
              <p className="text-xs text-vriddhi-accent/70 mt-1">Avg Score</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {detailTabs.map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveDetailTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium text-sm whitespace-nowrap transition-all
                ${activeDetailTab === tab.id ? 'bg-vriddhi-accent text-white' : 'bg-vriddhi-card text-vriddhi-muted hover:text-slate-900 dark:text-white hover:bg-vriddhi-border/50'}`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {activeDetailTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Performance Radar</h3>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={12} />
                <PolarRadiusAxis stroke="#334155" fontSize={10} />
                <Radar name={student.name} dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} strokeWidth={2} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-4">
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <Award size={20} className="text-emerald-600 dark:text-emerald-400" />
                What They're Good At
              </h3>
              {student.strengths.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {student.strengths.map((strength, i) => (
                    <span key={i} className="px-4 py-2 bg-emerald-100 dark:bg-emerald-900/30 text-green-400 rounded-xl text-sm font-medium border border-green-500/30">{strength}</span>
                  ))}
                </div>
              ) : <p className="text-sm text-vriddhi-muted">No strengths recorded yet</p>}
            </div>

            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <AlertTriangle size={20} className="text-amber-600 dark:text-amber-400" />
                Areas to Improve
              </h3>
              {student.weaknesses.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {student.weaknesses.map((weakness, i) => (
                    <span key={i} className="px-4 py-2 bg-amber-100 dark:bg-amber-900/30 text-amber-400 rounded-xl text-sm font-medium border border-amber-500/30">{weakness}</span>
                  ))}
                </div>
              ) : <p className="text-sm text-vriddhi-muted">No areas of concern identified</p>}
            </div>

            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Key Metrics</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-vriddhi-dark/50">
                  <p className="text-xs text-vriddhi-muted mb-1">Total Assessments</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{student.assessments.length}</p>
                </div>
                <div className="p-4 rounded-xl bg-vriddhi-dark/50">
                  <p className="text-xs text-vriddhi-muted mb-1">Class Rank</p>
                  <p className="text-2xl font-bold text-vriddhi-accent">#{classRank}</p>
                </div>
                <div className="p-4 rounded-xl bg-vriddhi-dark/50">
                  <p className="text-xs text-vriddhi-muted mb-1">Highest Score</p>
                  <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{Math.max(...student.assessments.map(a => a.score), 0)}%</p>
                </div>
                <div className="p-4 rounded-xl bg-vriddhi-dark/50">
                  <p className="text-xs text-vriddhi-muted mb-1">Lowest Score</p>
                  <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{Math.min(...student.assessments.map(a => a.score), 100)}%</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeDetailTab === 'academics' && (
        <div className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Assessment History</h3>
            {student.assessments.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-vriddhi-border">
                      <th className="table-header">Assessment</th>
                      <th className="table-header">Subject</th>
                      <th className="table-header">Date</th>
                      <th className="table-header">Score</th>
                      <th className="table-header">Rank</th>
                      <th className="table-header">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {student.assessments.map((assessment, i) => (
                      <tr key={i} className="hover:bg-vriddhi-dark/30 transition-colors">
                        <td className="table-cell font-medium">{assessment.name}</td>
                        <td className="table-cell text-vriddhi-muted">{assessment.subject}</td>
                        <td className="table-cell text-vriddhi-muted">{assessment.date}</td>
                        <td className="table-cell">
                          <div className="flex items-center gap-3">
                            <div className="w-24 h-2 bg-vriddhi-dark rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${assessment.score >= 90 ? 'bg-green-500' : assessment.score >= 75 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${assessment.score}%` }} />
                            </div>
                            <span className="font-semibold">{assessment.score}%</span>
                          </div>
                        </td>
                        <td className="table-cell">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${assessment.rank <= 3 ? 'bg-vriddhi-accent/20 text-vriddhi-accent' : 'bg-vriddhi-muted/20 text-vriddhi-muted'}`}>
                            #{assessment.rank}
                          </span>
                        </td>
                        <td className="table-cell">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${assessment.score >= 85 ? 'bg-emerald-100 dark:bg-emerald-900/30 text-green-400' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-400'}`}>
                            {assessment.score >= 85 ? 'Excellent' : 'Good'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-vriddhi-muted text-center py-8">No assessment records found</p>
            )}
          </div>
        </div>
      )}

      {activeDetailTab === 'insights' && (
        <div className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <TrendingUp size={20} className="text-vriddhi-accent" />
              AI-Powered Insights for {student.name}
            </h3>
            <div className="space-y-4">
              {student.avgScore >= 90 && (
                <div className="flex items-start gap-4 p-4 rounded-xl bg-green-500/5 border border-green-500/20">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center flex-shrink-0">
                    <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="font-medium text-green-600 dark:text-green-300">Exceptional Performer</p>
                    <p className="text-sm text-vriddhi-muted mt-1">Scoring {student.avgScore}% average, {student.name} is among the top performers in {student.course}. Consider for peer mentoring roles.</p>
                  </div>
                </div>
              )}
              {student.attendance < 80 && (
                <div className="flex items-start gap-4 p-4 rounded-xl bg-red-500/5 border border-red-500/20">
                  <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center flex-shrink-0">
                    <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <p className="font-medium text-red-600 dark:text-red-300">Attendance Concern</p>
                    <p className="text-sm text-vriddhi-muted mt-1">At {student.attendance}%, attendance is below recommended threshold. Schedule a mentorship check-in with {student.mentor}.</p>
                  </div>
                </div>
              )}
              {student.strengths.length > 0 && (
                <div className="flex items-start gap-4 p-4 rounded-xl bg-vriddhi-accent/5 border border-vriddhi-accent/20">
                  <div className="w-10 h-10 rounded-xl bg-vriddhi-accent/20 flex items-center justify-center flex-shrink-0">
                    <Target className="w-5 h-5 text-vriddhi-accent" />
                  </div>
                  <div>
                    <p className="font-medium text-vriddhi-accent">Core Strengths</p>
                    <p className="text-sm text-vriddhi-muted mt-1">Strong aptitude in: {student.strengths.join(', ')}. Recommend advanced coursework or projects in these areas.</p>
                  </div>
                </div>
              )}
              {student.weaknesses.length > 0 && (
                <div className="flex items-start gap-4 p-4 rounded-xl bg-amber-500/5 border border-amber-500/20">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <p className="font-medium text-amber-600 dark:text-amber-300">Development Areas</p>
                    <p className="text-sm text-vriddhi-muted mt-1">Needs support in: {student.weaknesses.join(', ')}. Consider remedial classes or peer tutoring.</p>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-blue-500/5 border border-blue-500/20">
                <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="font-medium text-blue-600 dark:text-blue-300">Recommendation</p>
                  <p className="text-sm text-vriddhi-muted mt-1">
                    {student.avgScore >= 85 ? 'Eligible for honors program and internship opportunities.' : student.avgScore >= 70 ? 'On track. Focus on consistent practice and revision.' : 'Needs structured study plan and regular check-ins.'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Actions</h3>
            <div className="space-y-3">
              <button className="w-full flex items-center gap-3 p-4 rounded-xl bg-vriddhi-dark/50 hover:bg-vriddhi-border/30 transition-colors text-left">
                <FileText className="w-5 h-5 text-vriddhi-accent" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">Generate Progress Report</p>
                  <p className="text-xs text-vriddhi-muted">Create a detailed PDF report for this student</p>
                </div>
                <ChevronRight size={16} className="text-vriddhi-muted" />
              </button>
              <button className="w-full flex items-center gap-3 p-4 rounded-xl bg-vriddhi-dark/50 hover:bg-vriddhi-border/30 transition-colors text-left">
                <Calendar className="w-5 h-5 text-vriddhi-accent" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">Schedule Mentorship Session</p>
                  <p className="text-xs text-vriddhi-muted">Book a one-on-one with {student.mentor}</p>
                </div>
                <ChevronRight size={16} className="text-vriddhi-muted" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

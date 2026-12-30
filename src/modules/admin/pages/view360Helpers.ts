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

export interface Student {
  id: string
  name: string
  regNo: string
  course: string
  batch: string
  division: string
  mentor: string
  attendance: number
  avgScore: number
  status: 'active' | 'warning' | 'critical'
  strengths: string[]
  weaknesses: string[]
  assessments: Assessment[]
}

export interface Assessment {
  name: string
  score: number
  date: string
  rank: number
  subject: string
}

// ─── Colors ─────────────────────────────────────────────
export const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6']

// ─── Helper: Generate CSV ───────────────────────────────
export function generateCSV(data: Record<string, unknown>[], filename: string) {
  if (data.length === 0) return
  const headers = Object.keys(data[0])
  const csv = [
    headers.join(','),
    ...data.map(row => headers.map(h => {
      const val = row[h]
      return `"${String(val ?? '').replace(/"/g, '""')}"`
    }).join(','))
  ].join('\n')

  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

// The print window is same-origin, so anything interpolated into it must be
// escaped — `title` carries student/college names, which staff can type.
export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

// ─── Helper: Generate PDF (A4 Print) ────────────────────
export function printToPDF(title: string) {
  const printWindow = window.open('', '_blank')
  if (!printWindow) return

  const content = document.getElementById('analytics-content')?.innerHTML || ''

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>${escapeHtml(title)}</title>
      <style>
        @page { size: A4; margin: 15mm; }
        body { font-family: Arial, sans-serif; color: #333; background: #fff; padding: 20px; }
        h1 { color: #0f172a; font-size: 24px; margin-bottom: 8px; }
        .subtitle { color: #64748b; font-size: 14px; margin-bottom: 24px; }
        .section { margin-bottom: 24px; page-break-inside: avoid; }
        .section-title { font-size: 16px; font-weight: bold; color: #0f172a; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 2px solid #14b8a6; }
        table { width: 100%; border-collapse: collapse; margin-top: 12px; }
        th { background: #f1f5f9; padding: 10px; text-align: left; font-size: 12px; font-weight: 600; color: #475569; border-bottom: 2px solid #e2e8f0; }
        td { padding: 10px; font-size: 12px; color: #334155; border-bottom: 1px solid #e2e8f0; }
        .metric-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
        .metric-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; text-align: center; }
        .metric-value { font-size: 28px; font-weight: bold; color: #0f172a; }
        .metric-label { font-size: 12px; color: #64748b; margin-top: 4px; }
        .badge { display: inline-block; padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 500; }
        .badge-green { background: #dcfce7; color: #166534; }
        .badge-amber { background: #fef3c7; color: #92400e; }
        .badge-red { background: #fee2e2; color: #991b1b; }
        .strength-tag { display: inline-block; background: #dcfce7; color: #166534; padding: 4px 10px; border-radius: 6px; font-size: 11px; margin: 2px; }
        .weakness-tag { display: inline-block; background: #fee2e2; color: #991b1b; padding: 4px 10px; border-radius: 6px; font-size: 11px; margin: 2px; }
        .progress-bar { width: 100%; height: 8px; background: #e2e8f0; border-radius: 4px; overflow: hidden; }
        .progress-fill { height: 100%; border-radius: 4px; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid #e2e8f0; }
        .logo { font-size: 20px; font-weight: bold; color: #14b8a6; }
        .date { font-size: 12px; color: #94a3b8; }
        @media print { body { padding: 0; } }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">Vriddhi - Academic Management</div>
        <div class="date">Generated: ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
      </div>
      <h1>${escapeHtml(title)}</h1>
      <p class="subtitle">Institute Performance Analytics Report</p>
      ${content}
      <div style="margin-top: 40px; padding-top: 16px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 11px; color: #94a3b8;">
        © Vriddhi Academic Management System - Confidential Report
      </div>
    </body>
    </html>
  `)
  printWindow.document.close()
  setTimeout(() => printWindow.print(), 500)
}

// ─── Firestore Hook for Students ──────────

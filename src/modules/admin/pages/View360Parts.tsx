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

export function DownloadMenu({ onCSV, onPDF }: { onCSV: () => void; onPDF: () => void }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 bg-vriddhi-card border border-vriddhi-border rounded-lg text-sm text-vriddhi-text hover:bg-vriddhi-border/50 transition-colors"
      >
        <Download size={14} />
        Export
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 w-48 bg-vriddhi-card border border-vriddhi-border rounded-xl shadow-xl z-50 overflow-hidden">
          <button
            onClick={() => { onCSV(); setOpen(false) }}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-vriddhi-text hover:bg-slate-500/5 dark:hover:bg-white/5 transition-colors"
          >
            <FileSpreadsheet size={16} className="text-emerald-600 dark:text-emerald-400" />
            Download Excel (CSV)
          </button>
          <button
            onClick={() => { onPDF(); setOpen(false) }}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-vriddhi-text hover:bg-slate-500/5 dark:hover:bg-white/5 transition-colors"
          >
            <Printer size={16} className="text-red-600 dark:text-red-400" />
            Print PDF (A4)
          </button>
        </div>
      )}
    </div>
  )
}

export function MetricCard({ label, value, subtext, color = 'text-slate-900 dark:text-white' }: { label: string; value: string; subtext?: string; color?: string }) {
  return (
    <div className="stat-card text-center">
      <p className={`text-3xl font-bold ${color}`}>{value}</p>
      <p className="text-sm text-vriddhi-muted mt-1">{label}</p>
      {subtext && <p className="text-xs text-vriddhi-muted mt-1">{subtext}</p>}
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────

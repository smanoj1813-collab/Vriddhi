import type { FeeCategory, FeeStatus } from '../../hooks/useFeeData';
import {
  DollarSign, Users, TrendingUp, AlertTriangle, CheckCircle,
  XCircle, Clock, Search, Filter, RefreshCw, Download, ChevronDown,
  ChevronUp, CreditCard, Wallet, Receipt, ArrowUpRight, ArrowDownRight,
  Loader2, GraduationCap, Calendar, BookOpen, Activity, Eye, Check, X,
  Upload, ShieldCheck, FileText, Image as ImageIcon, PlusCircle, Settings as SettingsIcon,
  AlertCircle,
} from 'lucide-react';
import type React from 'react';

export const STATUS_CONFIG: Record<FeeStatus, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  paid: { label: 'Paid', color: 'text-green-600 dark:text-green-400', bg: 'bg-green-500/15', icon: CheckCircle },
  pending: { label: 'Pending', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500/15', icon: Clock },
  overdue: { label: 'Overdue', color: 'text-red-600 dark:text-red-400', bg: 'bg-red-500/15', icon: AlertTriangle },
  partial: { label: 'Partial', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-500/15', icon: Wallet },
  waived: { label: 'Waived', color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-500/15', icon: XCircle },
}

export const CATEGORY_ICONS: Record<string, React.ElementType> = {
  tuition: GraduationCap,
  exam: BookOpen,
  university_exam: BookOpen,
  eligibility: GraduationCap,
  library: BookOpen,
  lab: Activity,
  hostel: Users,
  transport: Activity,
  misc: DollarSign,
}

export const COLORS = {
  paid: '#22c55e',
  pending: '#f59e0b',
  overdue: '#ef4444',
  partial: '#3b82f6',
  waived: '#a855f7',
  primary: '#14b8a6',
  accent: '#6366f1',
}

// ─── Custom Tooltip ──────────────────────────────────────

export const SUBMISSION_BADGES: Record<string, { label: string; className: string }> = {
  recorded: { label: 'Recorded', className: 'bg-green-500/15 text-green-600 dark:text-green-400' },
  pending_verification: { label: 'Awaiting verification', className: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
  verified: { label: 'Verified', className: 'bg-blue-500/15 text-blue-600 dark:text-blue-400' },
  rejected: { label: 'Rejected', className: 'bg-red-500/15 text-red-600 dark:text-red-400' },
}

export const FEE_CATEGORY_OPTIONS: { id: FeeCategory; label: string }[] = [
  { id: 'tuition', label: 'Tuition' },
  { id: 'exam', label: 'Exam' },
  { id: 'university_exam', label: 'University Exam' },
  { id: 'eligibility', label: 'Eligibility' },
  { id: 'library', label: 'Library' },
  { id: 'lab', label: 'Lab' },
  { id: 'hostel', label: 'Hostel' },
  { id: 'transport', label: 'Transport' },
  { id: 'misc', label: 'Miscellaneous' },
]

import React, { useState, useEffect } from 'react'
import {
  DollarSign, Users, TrendingUp, AlertTriangle, CheckCircle,
  XCircle, Clock, Search, Filter, RefreshCw, Download, ChevronDown,
  ChevronUp, CreditCard, Wallet, Receipt, ArrowUpRight, ArrowDownRight,
  Loader2, GraduationCap, Calendar, BookOpen, Activity, Eye, Check, X,
  Upload, ShieldCheck, FileText, Image as ImageIcon, PlusCircle, Settings as SettingsIcon,
  AlertCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Legend
} from 'recharts'
import { useFeeData, FeePayment, FeeStatus, PaymentMode } from '../../hooks/useFeeData'
import { describeOfficeEmptyState } from '../../utils/officeLinkage'
import {
  fetchFeePayments,
  fetchFeeTransactions,
  setReceiptPrefix,
  type CollectPaymentResult,
  type FeeCategory,
  type FeeStructure,
  type FeeStudent,
  type FeeTransaction,
} from '../../api/feeApi'
import { ALL_PAYMENT_MODES, type BrandingSettings } from '../../api/financeApi'
import { useFinanceRules } from '../../hooks/useFinanceRules'
import { uploadPaymentProof } from '../../api/feeProofStorage'
import { suggestTransactionId } from '../../utils/feeReference'
import { feeNetPayable } from '../../utils/financeRules'
import { buildReceiptModel } from '../../utils/financeReceipt'
import { downloadReceiptPdf } from '../../../../shared/utils/receiptPdf'
import { useThemeMode } from '../../../../shared/contexts/ThemeProvider'
import { useNotification } from '../../../../shared/providers/NotificationProvider'
import FeeAssignmentModal from '../FeeAssignmentModal'
import FeeStructureModal from '../FeeStructureModal'
import { COLORS } from './feeConstants';

export function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name?: string; value?: unknown; color?: string }>; label?: string }) {
  if (!active || !payload || !payload.length) return null
  return (
    <div className="bg-vriddhi-card border border-vriddhi-border rounded-xl p-3 shadow-xl z-50">
      <p className="text-sm font-semibold text-slate-900 dark:text-white mb-2">{label}</p>
      {payload.map((entry, idx: number) => (
        <div key={idx} className="flex items-center gap-2 text-xs">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-vriddhi-muted">{entry.name}:</span>
          <span className="text-slate-900 dark:text-white font-medium">
            {typeof entry.value === 'number' ? entry.value.toLocaleString('en-IN') : String(entry.value ?? '')}
          </span>
        </div>
      ))}
    </div>
  )
}

// ─── Stat Card ─────────────────────────────────────────
type StatIcon = React.ComponentType<{ className?: string }>;

export function StatCard({ label, value, subtext, icon: Icon, color, trend, trendUp, loading }: { label: string; value: React.ReactNode; subtext?: string; icon: StatIcon; color: string; trend?: string; trendUp?: boolean; loading?: boolean }) {
  return (
    <div className="stat-card relative overflow-hidden">
      <div className={`absolute top-0 right-0 w-20 h-20 rounded-full opacity-5 -mr-6 -mt-6 ${color}`} />
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${color} bg-opacity-20 flex items-center justify-center`}>
          <Icon className="w-5 h-5" />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-medium ${trendUp ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {trend}
          </div>
        )}
      </div>
      {loading ? (
        <Loader2 className="w-6 h-6 animate-spin text-vriddhi-muted" />
      ) : (
        <p className="text-xl font-bold text-slate-900 dark:text-white">{value}</p>
      )}
      <p className="text-xs text-vriddhi-muted mt-0.5">{label}</p>
      {subtext && <p className="text-[10px] text-vriddhi-muted/60 mt-0.5">{subtext}</p>}
    </div>
  )
}

// ─── Collect Payment Modal ─────────────────────────────
export function isReceiptable(txn: FeeTransaction): boolean {
  return txn.type === 'payment'
    && Boolean(txn.receiptNo)
    && txn.submissionStatus !== 'pending_verification'
    && txn.submissionStatus !== 'rejected'
}

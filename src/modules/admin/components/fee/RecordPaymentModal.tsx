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
import { FEE_CATEGORY_OPTIONS, STATUS_CONFIG } from './feeConstants';

export function RecordPaymentModal({
  students, structures, loadError, onClose, onPick, onCreateInvoice, onRetry,
}: {
  students: FeeStudent[]
  structures: FeeStructure[]
  /**
   * Set when the student directory could not be READ. Without it an
   * authorisation or identity failure is indistinguishable from a college with
   * no students, and this modal — the finance team's main entry point — told
   * them "No students found for this college." when the real answer was that
   * their account is not (yet) linked to the college the rules check.
   */
  loadError?: string | null
  onClose: () => void
  onPick: (payment: FeePayment) => void
  onCreateInvoice: (input: import('../../api/feeApi').CreateFeePaymentInput) => Promise<FeePayment | null>
  onRetry?: () => void
}) {
  const [search, setSearch] = useState('')
  const [student, setStudent] = useState<FeeStudent | null>(null)
  const [fees, setFees] = useState<FeePayment[]>([])
  const [loadingFees, setLoadingFees] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [category, setCategory] = useState<FeeCategory>('tuition')
  const [amount, setAmount] = useState('')
  const [remarks, setRemarks] = useState('')
  const [structureId, setStructureId] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const matches = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = q
      ? students.filter(st => `${st.name} ${st.regNo} ${st.course} ${st.batch}`.toLowerCase().includes(q))
      : students
    return list.slice(0, 50)
  }, [search, students])

  useEffect(() => {
    if (!student) return
    let active = true
    setLoadingFees(true)
    setError(null)
    fetchFeePayments({ studentId: student.id })
      .then(rows => { if (active) setFees(rows) })
      .catch(() => { if (active) setError('Could not load this student\u2019s fees.') })
      .finally(() => { if (active) setLoadingFees(false) })
    return () => { active = false }
  }, [student])

  const open = fees.filter(f => f.status === 'pending' || f.status === 'overdue' || f.status === 'partial')
  const closed = fees.filter(f => !open.includes(f))

  const applyStructure = (id: string) => {
    setStructureId(id)
    const st = structures.find(x => x.id === id)
    if (st) { setCategory(st.category); setAmount(String(st.amount)); setRemarks(st.name) }
  }

  const createAndCollect = async () => {
    if (!student) return
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0) { setError('Enter the fee amount.'); return }
    setSaving(true)
    setError(null)
    try {
      const created = await onCreateInvoice({
        studentId: student.id,
        studentName: student.name,
        regNo: student.regNo,
        course: student.course,
        batch: student.batch,
        structureId: structureId || undefined,
        category,
        amount: value,
        dueDate: new Date().toISOString().slice(0, 10),
        remarks: remarks.trim() || undefined,
      })
      if (created) onPick(created)
      else setError('Could not create the fee entry.')
    } finally {
      setSaving(false)
    }
  }

  const relevantStructures = student
    ? structures.filter(st => !st.course || !student.course || st.course === student.course)
    : structures

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 z-10 bg-vriddhi-card flex items-center justify-between p-6 border-b border-vriddhi-border">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-vriddhi-accent" /> Record Payment
            </h2>
            <p className="text-xs text-vriddhi-muted mt-0.5">
              {student ? 'Choose the fee this payment is for.' : 'Search the student who is paying.'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-500/10 dark:hover:bg-white/10 rounded-lg transition-colors">
            <X className="w-5 h-5 text-vriddhi-muted" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {!student ? (
            <>
              <div className="flex items-center gap-2 bg-vriddhi-dark/50 border border-vriddhi-border rounded-xl px-3 py-2.5">
                <Search className="w-4 h-4 text-vriddhi-muted" />
                <input
                  autoFocus
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Name, registration number, course…"
                  className="bg-transparent text-sm text-vriddhi-text focus:outline-none w-full placeholder:text-vriddhi-muted/50"
                />
              </div>
              {students.length === 0 && loadError ? (
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-4 flex flex-col items-center gap-3 text-center">
                  <AlertCircle className="w-5 h-5 text-amber-500" />
                  <p className="text-sm text-amber-700 dark:text-amber-300">{loadError}</p>
                  {onRetry && (
                    <button
                      onClick={onRetry}
                      className="px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-200 text-sm font-medium hover:bg-amber-500/25 transition-colors flex items-center gap-2"
                    >
                      <RefreshCw size={14} /> Retry
                    </button>
                  )}
                </div>
              ) : students.length === 0 ? (
                <p className="text-sm text-vriddhi-muted py-6 text-center">
                  {describeOfficeEmptyState('students')}
                </p>
              ) : (
                <div className="divide-y divide-vriddhi-border rounded-xl border border-vriddhi-border overflow-hidden">
                  {matches.map(st => (
                    <button
                      key={st.id}
                      onClick={() => setStudent(st)}
                      className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-vriddhi-accent/5 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-vriddhi-accent/10 flex items-center justify-center shrink-0">
                          <span className="text-xs font-bold text-vriddhi-accent">{st.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</span>
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{st.name}</p>
                          <p className="text-xs text-vriddhi-muted truncate">{st.regNo || '—'} · {st.course || '—'} {st.batch ? `· ${st.batch}` : ''}</p>
                        </div>
                      </div>
                      <span className="text-xs text-vriddhi-accent font-medium whitespace-nowrap">Select →</span>
                    </button>
                  ))}
                  {matches.length === 0 && <p className="text-sm text-vriddhi-muted p-4">No match for “{search}”.</p>}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="flex items-center justify-between p-4 rounded-xl bg-vriddhi-dark/40 border border-vriddhi-border">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{student.name}</p>
                  <p className="text-xs text-vriddhi-muted">{student.regNo || '—'} · {student.course || '—'} {student.batch ? `· ${student.batch}` : ''}</p>
                </div>
                <button onClick={() => { setStudent(null); setFees([]); setShowNew(false) }} className="text-xs text-vriddhi-accent hover:underline">
                  Change student
                </button>
              </div>

              {loadingFees ? (
                <div className="flex items-center gap-2 text-sm text-vriddhi-muted py-4"><Loader2 className="w-4 h-4 animate-spin" /> Loading fees…</div>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">Outstanding fees</p>
                  {open.length === 0 && <p className="text-sm text-vriddhi-muted">No outstanding fees. Raise a new fee below to record a payment.</p>}
                  {open.map(f => {
                    const st = STATUS_CONFIG[f.status]
                    return (
                      <div key={f.id} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-vriddhi-border bg-vriddhi-dark/20">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-white capitalize">{f.category.replace(/_/g, ' ')} fee</p>
                          <p className="text-xs text-vriddhi-muted">Due {f.dueDate || '—'} · Paid ₹{f.paidAmount.toLocaleString('en-IN')} of ₹{f.amount.toLocaleString('en-IN')}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full ${st.bg} ${st.color}`}>{st.label}</span>
                          <span className="text-sm font-bold text-amber-600 dark:text-amber-400">₹{feeNetPayable(f).toLocaleString('en-IN')}</span>
                          <button onClick={() => onPick(f)} className="px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-vriddhi-accent hover:bg-teal-600 transition-colors">
                            Collect
                          </button>
                        </div>
                      </div>
                    )
                  })}
                  {closed.length > 0 && (
                    <p className="text-[11px] text-vriddhi-muted">{closed.length} settled / waived fee{closed.length === 1 ? '' : 's'} hidden.</p>
                  )}
                </div>
              )}

              <div className="rounded-xl border border-dashed border-vriddhi-border p-4 space-y-3">
                <button onClick={() => setShowNew(v => !v)} className="flex items-center gap-2 text-sm font-medium text-vriddhi-accent">
                  <PlusCircle className="w-4 h-4" /> {showNew ? 'Hide new fee' : 'Record a payment for a new / ad-hoc fee'}
                </button>
                {showNew && (
                  <div className="space-y-3">
                    {relevantStructures.length > 0 && (
                      <div>
                        <label className="text-sm text-vriddhi-muted mb-1 block">Start from a fee template (optional)</label>
                        <select value={structureId} onChange={e => applyStructure(e.target.value)} className="input-field">
                          <option value="">— None —</option>
                          {relevantStructures.map(st => (
                            <option key={st.id} value={st.id}>{st.name} · ₹{st.amount.toLocaleString('en-IN')}{st.course ? ` · ${st.course}` : ''}</option>
                          ))}
                        </select>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-sm text-vriddhi-muted mb-1 block">Fee type</label>
                        <select value={category} onChange={e => setCategory(e.target.value as FeeCategory)} className="input-field">
                          {FEE_CATEGORY_OPTIONS.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="text-sm text-vriddhi-muted mb-1 block">Fee amount (₹)</label>
                        <input type="number" min={1} value={amount} onChange={e => setAmount(e.target.value)} className="input-field" />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm text-vriddhi-muted mb-1 block">Description (printed on the receipt)</label>
                      <input value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="e.g. ID card replacement" className="input-field" />
                    </div>
                    <button
                      onClick={createAndCollect}
                      disabled={saving}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white bg-vriddhi-accent hover:bg-teal-600 transition-colors disabled:opacity-50"
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      Create fee &amp; continue to payment
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-600 dark:text-red-400">{error}</div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Receipt ready (after a payment is recorded) ───────

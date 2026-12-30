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
import { useFeeData, FeePayment, FeeStatus, PaymentMode } from '../hooks/useFeeData'
import { describeOfficeEmptyState } from '../utils/officeLinkage'
import {
  fetchFeePayments,
  fetchFeeTransactions,
  setReceiptPrefix,
  type CollectPaymentResult,
  type FeeCategory,
  type FeeStructure,
  type FeeStudent,
  type FeeTransaction,
} from '../api/feeApi'
import { ALL_PAYMENT_MODES, type BrandingSettings } from '../api/financeApi'
import { useFinanceRules } from '../hooks/useFinanceRules'
import { uploadPaymentProof } from '../api/feeProofStorage'
import { suggestTransactionId } from '../utils/feeReference'
import { feeNetPayable } from '../utils/financeRules'
import { buildReceiptModel } from '../utils/financeReceipt'
import { downloadReceiptPdf } from '../../../shared/utils/receiptPdf'
import { useThemeMode } from '../../../shared/contexts/ThemeProvider'
import { useNotification } from '../../../shared/providers/NotificationProvider'
import FeeAssignmentModal from '../components/FeeAssignmentModal'
import FeeStructureModal from '../components/FeeStructureModal'
import { CATEGORY_ICONS, COLORS, STATUS_CONFIG } from '../components/fee/feeConstants';
import { CustomTooltip, StatCard, isReceiptable } from '../components/fee/FeeShared';
import { CollectPaymentModal } from '../components/fee/CollectPaymentModal';
import { WaiveFeeModal } from '../components/fee/WaiveFeeModal';
import { PaymentDetailModal } from '../components/fee/PaymentDetailModal';
import { RecordPaymentModal } from '../components/fee/RecordPaymentModal';
import { ReceiptReadyModal } from '../components/fee/ReceiptReadyModal';

export default function AdminFeeManagement() {
  const { resolvedMode } = useThemeMode()
  const { showSuccess, showError } = useNotification()
  const chartGrid = resolvedMode === 'dark' ? '#334155' : '#e2e8f0'
  const chartAxis = resolvedMode === 'dark' ? '#94a3b8' : '#64748b'
  const {
    loading,
    loadError,
    filters,
    allPayments,
    summary,
    courseSummary,
    categorySummary,
    monthlyCollection,
    overduePayments,
    students,
    feeStructures,
    updateFilters,
    refreshData,
    collectPayment,
    verifyPaymentProof,
    applyDiscount,
    waiveFee,
    createFeePayment,
    createFeeStructure,
  } = useFeeData()

  const { rules: financeRules, branding } = useFinanceRules()
  const paymentModes = financeRules.enabledPaymentModes?.length ? financeRules.enabledPaymentModes : ALL_PAYMENT_MODES

  useEffect(() => {
    setReceiptPrefix(branding.receiptPrefix)
  }, [branding.receiptPrefix])

  const [selectedPayment, setSelectedPayment] = useState<FeePayment | null>(null)
  const [modalMode, setModalMode] = useState<'collect' | 'waive' | 'detail' | null>(null)
  const [showRecordPayment, setShowRecordPayment] = useState(false)
  const [receiptReady, setReceiptReady] = useState<{ payment: FeePayment; result: CollectPaymentResult } | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const [expandedRow, setExpandedRow] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'payments' | 'overdue'>('overview')
  const [showAssignment, setShowAssignment] = useState(false)
  const [showStructure, setShowStructure] = useState(false)

  const handleCollect = async (
    amount: number,
    mode: PaymentMode,
    details: { transactionId: string; bankReference: string; paidOn: string; remarks: string; screenshotUrl?: string },
  ) => {
    if (!selectedPayment) return null
    const result = await collectPayment(selectedPayment.id, amount, mode, details.remarks, {
      transactionId: details.transactionId,
      bankReference: details.bankReference,
      paidOn: details.paidOn,
      screenshotUrl: details.screenshotUrl,
    })
    if (result) {
      showSuccess(`Payment recorded — receipt ${result.receiptNo}.`)
      // Snapshot the ledger as it will read after this credit, for the receipt.
      const paidAfter = Math.min(selectedPayment.amount, selectedPayment.paidAmount + result.amount)
      setReceiptReady({
        payment: { ...selectedPayment, paidAmount: paidAfter, status: paidAfter >= feeNetPayable({ ...selectedPayment, paidAmount: 0 }) ? 'paid' : 'partial' },
        result,
      })
    }
    return result
  }

  /** Build + download the receipt for one credited transaction. */
  const downloadTxnReceipt = async (payment: FeePayment, txn: {
    receiptNo?: string; transactionId?: string; bankReference?: string; paymentMode?: PaymentMode;
    amount: number; paidOn?: string; createdAt?: string; submissionStatus?: string; remarks?: string
  }) => {
    await downloadReceiptPdf(buildReceiptModel({
      payment,
      transaction: txn,
      branding,
      discountTotal: payment.discountTotal,
      lateFine: payment.lateFine,
      remarks: txn.remarks || undefined,
    }))
  }

  /** Row action: download the most recent receipt of a fee. */
  const downloadLatestReceipt = async (payment: FeePayment) => {
    setDownloadingId(payment.id)
    try {
      const txns = await fetchFeeTransactions(payment.id)
      const latest = txns.find(isReceiptable)
      if (latest) {
        await downloadTxnReceipt(payment, latest)
      } else if (payment.receiptNo) {
        // Legacy rows credited before the transactions trail existed.
        await downloadTxnReceipt(payment, {
          receiptNo: payment.receiptNo,
          transactionId: payment.transactionId,
          bankReference: payment.bankReference,
          paymentMode: payment.paymentMode,
          amount: payment.paidAmount,
          paidOn: payment.paidDate,
        })
      } else {
        showError('No receipt yet — record a payment for this fee first.')
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Could not generate the receipt.')
    } finally {
      setDownloadingId(null)
    }
  }

  const handleVerifyProof = async (transactionId: string, decision: 'approve' | 'reject') => {
    if (!selectedPayment) return
    try {
      await verifyPaymentProof(selectedPayment.id, transactionId, decision)
      showSuccess(decision === 'approve' ? 'Payment verified and credited to the ledger.' : 'Submission rejected.')
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Could not update the submission.')
    }
  }

  const handleApplyDiscount = async (amount: number, label: string) => {
    if (!selectedPayment) return false
    try {
      const ok = await applyDiscount(selectedPayment.id, { amount, label })
      if (ok) showSuccess(`Discount of ₹${amount.toLocaleString('en-IN')} applied.`)
      return ok
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Could not apply the discount.')
      return false
    }
  }

  const handleWaive = async (remarks: string) => {
    if (!selectedPayment) return false
    const success = await waiveFee(selectedPayment.id, remarks)
    if (success) showSuccess('Fee waived and audit transaction recorded.')
    else showError('Fee could not be waived. Refresh the ledger and try again.')
    return success
  }

  const handleCreateInvoice = async (input: import('../api/feeApi').CreateFeePaymentInput) => {
    const created = await createFeePayment(input)
    if (created) showSuccess(`Fee invoice created for ${created.studentName}.`)
    else showError('Could not create the fee invoice.')
    return Boolean(created)
  }

  const handleCreateStructure = async (input: Omit<import('../api/feeApi').FeeStructure, 'id'>) => {
    const created = await createFeeStructure(input)
    if (created) showSuccess(`Fee template “${created.name}” saved.`)
    else showError('Could not save the fee template.')
    return Boolean(created)
  }

  const exportPayments = () => {
    const escape = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`
    const header = ['Student', 'Registration No', 'Course', 'Batch', 'Category', 'Amount', 'Paid', 'Outstanding', 'Status', 'Due Date', 'Receipt No']
    const rows = allPayments.map(payment => [
      payment.studentName, payment.regNo, payment.course, payment.batch, payment.category,
      payment.amount, payment.paidAmount, Math.max(0, payment.amount - payment.paidAmount),
      payment.status, payment.dueDate, payment.receiptNo || '',
    ])
    const csv = [header, ...rows].map(row => row.map(escape).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `fee-ledger-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  // Filter options come from the college's own data, not a hard-coded list.
  const courseOptions = React.useMemo(() => {
    const set = new Set<string>()
    for (const st of students) if (st.course) set.add(st.course)
    for (const p of allPayments) if (p.course) set.add(p.course)
    for (const f of feeStructures) if (f.course) set.add(f.course)
    if (filters.course !== 'all') set.add(filters.course)
    return [...set].sort()
  }, [students, allPayments, feeStructures, filters.course])
  const batchOptions = React.useMemo(() => {
    const set = new Set<string>()
    for (const st of students) if (st.batch) set.add(st.batch)
    for (const p of allPayments) if (p.batch) set.add(p.batch)
    if (filters.batch !== 'all') set.add(filters.batch)
    return [...set].sort()
  }, [students, allPayments, filters.batch])

  const statusData = [
    { name: 'Paid', value: summary.countPaid, color: COLORS.paid },
    { name: 'Pending', value: summary.countPending, color: COLORS.pending },
    { name: 'Overdue', value: summary.countOverdue, color: COLORS.overdue },
    { name: 'Partial', value: summary.countPartial, color: COLORS.partial },
  ].filter(s => s.value > 0)

  const collectionRate = summary.totalDue > 0
    ? Math.round((summary.totalPaid / summary.totalDue) * 1000) / 10
    : 0

  return (
    <div className="page-container">
      {/* A ledger that could not be READ is not a ledger with nothing in it.
          Without this the desk sees an empty college and starts auditing
          student imports instead of the account's college link. */}
      {loadError && (
        <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center gap-3">
          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
          <p className="text-sm text-amber-700 dark:text-amber-300 flex-1">{loadError}</p>
          <button
            onClick={refreshData}
            className="shrink-0 px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-200 text-sm font-medium hover:bg-amber-500/25 transition-colors flex items-center gap-2"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Retry
          </button>
        </div>
      )}
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 gap-4">
        <div>
          <h1 className="section-title mb-1 flex items-center gap-3">
            <DollarSign className="w-7 h-7 text-vriddhi-accent" />
            Fee Management
          </h1>
          <p className="text-vriddhi-muted">Manage student fees, collect payments, and track financial status</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={refreshData}
            className="flex items-center gap-2 px-4 py-2 bg-vriddhi-card border border-vriddhi-border rounded-xl text-sm text-vriddhi-text hover:bg-vriddhi-border/50 transition-colors"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button
            onClick={() => setShowRecordPayment(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl text-sm font-medium hover:bg-green-700 transition-colors shadow-sm"
          >
            <Wallet size={16} />
            Record payment
          </button>
          <button
            onClick={() => setShowStructure(true)}
            className="flex items-center gap-2 px-4 py-2 bg-vriddhi-card border border-vriddhi-border text-vriddhi-text rounded-xl text-sm hover:bg-vriddhi-border/50 transition-colors"
          >
            <BookOpen size={16} />
            New template
          </button>
          <button
            onClick={() => setShowAssignment(true)}
            className="flex items-center gap-2 px-4 py-2 bg-vriddhi-accent text-white rounded-xl text-sm hover:bg-teal-600 transition-colors"
          >
            <CreditCard size={16} />
            Assign fee
          </button>
          <button
            onClick={exportPayments}
            disabled={allPayments.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-vriddhi-card border border-vriddhi-border text-vriddhi-text rounded-xl text-sm hover:bg-vriddhi-border/50 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={16} />
            Export CSV
          </button>
          <Link
            to="/admin/finance-settings"
            title="Finance settings"
            className="flex items-center gap-2 px-3 py-2 bg-vriddhi-card border border-vriddhi-border text-vriddhi-text rounded-xl text-sm hover:bg-vriddhi-border/50 transition-colors"
          >
            <SettingsIcon size={16} />
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {[
          { id: 'overview', label: 'Overview', icon: TrendingUp },
          { id: 'payments', label: 'All Payments', icon: CreditCard },
          { id: 'overdue', label: 'Overdue', icon: AlertTriangle },
        ].map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'overview' | 'payments' | 'overdue')}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium text-sm whitespace-nowrap transition-all
                ${activeTab === tab.id ? 'bg-vriddhi-accent text-white' : 'bg-vriddhi-card text-vriddhi-muted hover:text-slate-900 dark:hover:text-white hover:bg-vriddhi-border/50'}`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
              {tab.id === 'overdue' && overduePayments.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 bg-red-500 text-white text-[10px] rounded-full">
                  {overduePayments.length}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* ─── OVERVIEW TAB ───────────────────────────────── */}
      {activeTab === 'overview' && (
                <div className="space-y-6">
          {/* KPI Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Fee Due"
              value={`₹${summary.totalDue.toLocaleString('en-IN')}`}
              subtext="Across all students"
              icon={DollarSign}
              color="bg-blue-500 text-blue-600 dark:text-blue-400"
              loading={loading}
            />
            <StatCard
              label="Total Collected"
              value={`₹${summary.totalPaid.toLocaleString('en-IN')}`}
              subtext={`${collectionRate}% collection rate`}
              icon={CheckCircle}
              color="bg-green-500 text-green-600 dark:text-green-400"
              trend="+8.2%"
              trendUp={true}
              loading={loading}
            />
            <StatCard
              label="Pending Amount"
              value={`₹${(summary.totalPending + summary.totalOverdue).toLocaleString('en-IN')}`}
              subtext={`${summary.countPending + summary.countOverdue} pending records`}
              icon={Clock}
              color="bg-amber-500 text-amber-600 dark:text-amber-400"
              loading={loading}
            />
            <StatCard
              label="Overdue Amount"
              value={`₹${summary.totalOverdue.toLocaleString('en-IN')}`}
              subtext={`${summary.countOverdue} overdue records`}
              icon={AlertTriangle}
              color="bg-red-500 text-red-600 dark:text-red-400"
              trend="-2.1%"
              trendUp={false}
              loading={loading}
            />
          </div>

          {/* Secondary Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-vriddhi-muted">Paid Records</span>
                <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
              </div>
              <p className="text-xl font-bold text-slate-900 dark:text-white">{summary.countPaid}</p>
            </div>
            <div className="glass-card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-vriddhi-muted">Partial Payments</span>
                <Wallet className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <p className="text-xl font-bold text-slate-900 dark:text-white">{summary.countPartial}</p>
            </div>
            <div className="glass-card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-vriddhi-muted">Waived</span>
                <XCircle className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              </div>
              <p className="text-xl font-bold text-slate-900 dark:text-white">₹{summary.totalWaived.toLocaleString('en-IN')}</p>
            </div>
            <div className="glass-card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-vriddhi-muted">Collection Rate</span>
                <TrendingUp className="w-4 h-4 text-vriddhi-accent" />
              </div>
              <p className="text-xl font-bold text-slate-900 dark:text-white">{collectionRate}%</p>
            </div>
          </div>

          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Course-wise Summary */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">Course-wise Fee Collection</h3>
              <p className="text-xs text-vriddhi-muted mb-4">Total due vs collected by course</p>
              {loading ? (
                <div className="h-[280px] flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-vriddhi-muted" />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={courseSummary} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} vertical={false} />
                    <XAxis dataKey="course" stroke={chartAxis} fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke={chartAxis} fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="totalDue" name="Total Due" fill={COLORS.accent} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="totalPaid" name="Total Paid" fill={COLORS.primary} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Status Distribution */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">Payment Status Distribution</h3>
              <p className="text-xs text-vriddhi-muted mb-4">Breakdown of all fee records</p>
              {loading ? (
                <div className="h-[280px] flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-vriddhi-muted" />
                </div>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={4}
                        dataKey="value"
                        stroke="none"
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-wrap justify-center gap-3 mt-2">
                    {statusData.map((item) => (
                      <div key={item.name} className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-[11px] text-vriddhi-muted">{item.name}</span>
                        <span className="text-[11px] text-slate-900 dark:text-white font-medium">({item.value})</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Charts Row 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category-wise Summary */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">Fee Category Breakdown</h3>
              <p className="text-xs text-vriddhi-muted mb-4">Distribution by fee type</p>
              {loading ? (
                <div className="h-[280px] flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-vriddhi-muted" />
                </div>
              ) : (
                <div className="space-y-3">
                  {categorySummary.map((cat) => {
                    const Icon = CATEGORY_ICONS[cat.category] || DollarSign
                    const percent = cat.totalDue > 0 ? Math.round((cat.totalPaid / cat.totalDue) * 100) : 0
                    return (
                      <div key={cat.category} className="flex items-center gap-4 p-3 rounded-xl bg-vriddhi-dark/30 hover:bg-vriddhi-dark/50 transition-colors">
                        <div className="w-10 h-10 rounded-lg bg-vriddhi-accent/10 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-5 h-5 text-vriddhi-accent" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-sm font-medium text-slate-900 dark:text-white capitalize">{cat.category} Fee</p>
                            <span className="text-xs text-vriddhi-muted">{cat.count} records</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-2 bg-vriddhi-dark rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full bg-vriddhi-accent transition-all duration-500"
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                            <span className="text-xs text-slate-900 dark:text-white font-medium w-10 text-right">{percent}%</span>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-sm font-bold text-slate-900 dark:text-white">₹{cat.totalDue.toLocaleString('en-IN')}</p>
                          <p className="text-[10px] text-green-600 dark:text-green-400">₹{cat.totalPaid.toLocaleString('en-IN')} collected</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Monthly Collection Trend */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">Monthly Collection</h3>
              <p className="text-xs text-vriddhi-muted mb-4">Fee collection trend over the year</p>
              {loading ? (
                <div className="h-[280px] flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-vriddhi-muted" />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={monthlyCollection}>
                    <defs>
                      <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} vertical={false} />
                    <XAxis dataKey="month" stroke={chartAxis} fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke={chartAxis} fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="collected" name="Collected" stroke={COLORS.primary} fillOpacity={1} fill="url(#colorCollected)" strokeWidth={2} />
                    <Area type="monotone" dataKey="target" name="Target" stroke={COLORS.accent} strokeDasharray="5 5" fillOpacity={0} strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── ALL PAYMENTS TAB ───────────────────────────── */}
      {activeTab === 'payments' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="glass-card p-4">
            <div className="flex flex-col lg:flex-row gap-4 flex-wrap">
              <div className="flex items-center gap-2 bg-vriddhi-dark/50 border border-vriddhi-border rounded-xl px-3 py-2 flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-vriddhi-muted" />
                <input
                  type="text"
                  placeholder="Search by name, reg no..."
                  value={filters.search}
                  onChange={(e) => updateFilters({ search: e.target.value })}
                  className="bg-transparent text-sm text-vriddhi-text focus:outline-none w-full placeholder:text-vriddhi-muted/50"
                />
              </div>
              <div className="flex items-center gap-2 bg-vriddhi-dark/50 border border-vriddhi-border rounded-xl px-3 py-2">
                <Filter className="w-4 h-4 text-vriddhi-muted" />
                <select
                  value={filters.course}
                  onChange={(e) => updateFilters({ course: e.target.value })}
                  className="bg-transparent text-sm text-vriddhi-text focus:outline-none cursor-pointer"
                >
                  <option value="all">All Courses</option>
                  {courseOptions.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-2 bg-vriddhi-dark/50 border border-vriddhi-border rounded-xl px-3 py-2">
                <Calendar className="w-4 h-4 text-vriddhi-muted" />
                <select
                  value={filters.batch}
                  onChange={(e) => updateFilters({ batch: e.target.value })}
                  className="bg-transparent text-sm text-vriddhi-text focus:outline-none cursor-pointer"
                >
                  <option value="all">All Batches</option>
                  {batchOptions.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2 bg-vriddhi-dark/50 border border-vriddhi-border rounded-xl px-3 py-2">
                <Activity className="w-4 h-4 text-vriddhi-muted" />
                <select
                  value={filters.status}
                  onChange={(e) => updateFilters({ status: e.target.value as typeof filters.status })}
                  className="bg-transparent text-sm text-vriddhi-text focus:outline-none cursor-pointer"
                >
                  <option value="all">All Status</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="overdue">Overdue</option>
                  <option value="partial">Partial</option>
                  <option value="waived">Waived</option>
                </select>
              </div>
              <div className="flex items-center gap-2 bg-vriddhi-dark/50 border border-vriddhi-border rounded-xl px-3 py-2">
                <DollarSign className="w-4 h-4 text-vriddhi-muted" />
                <select
                  value={filters.category}
                  onChange={(e) => updateFilters({ category: e.target.value as typeof filters.category })}
                  className="bg-transparent text-sm text-vriddhi-text focus:outline-none cursor-pointer"
                >
                  <option value="all">All Categories</option>
                  <option value="tuition">Tuition</option>
                  <option value="exam">Exam</option>
                  <option value="university_exam">University Exam (BCU/BNU)</option>
                  <option value="eligibility">Eligibility (UUCMS)</option>
                  <option value="library">Library</option>
                  <option value="lab">Lab</option>
                  <option value="hostel">Hostel</option>
                  <option value="transport">Transport</option>
                  <option value="misc">Misc</option>
                </select>
              </div>
            </div>
          </div>

          {/* Payments Table */}
          <div className="glass-card overflow-hidden">
            <div className="p-4 border-b border-vriddhi-border flex items-center justify-between">
              <p className="text-sm text-vriddhi-muted">
                Showing <span className="text-slate-900 dark:text-white font-medium">{allPayments.length}</span> records
              </p>
            </div>
            {loading ? (
              <div className="h-[300px] flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-vriddhi-muted" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-vriddhi-border">
                      <th className="table-header">Student</th>
                      <th className="table-header">Reg No</th>
                      <th className="table-header">Course</th>
                      <th className="table-header">Category</th>
                      <th className="table-header text-right">Amount</th>
                      <th className="table-header text-right">Paid</th>
                      <th className="table-header text-center">Status</th>
                      <th className="table-header text-center">Due Date</th>
                      <th className="table-header text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allPayments.map((payment) => {
                      const status = STATUS_CONFIG[payment.status]
                      const StatusIcon = status.icon
                      const remaining = payment.amount - payment.paidAmount
                      return (
                        <React.Fragment key={payment.id}>
                          <tr className="hover:bg-vriddhi-dark/30 transition-colors group">
                            <td className="table-cell">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-vriddhi-accent/10 flex items-center justify-center">
                                  <span className="text-xs font-bold text-vriddhi-accent">
                                    {payment.studentName.split(' ').map(n => n[0]).join('')}
                                  </span>
                                </div>
                                <span className="font-medium text-slate-900 dark:text-white">{payment.studentName}</span>
                              </div>
                            </td>
                            <td className="table-cell text-vriddhi-muted">{payment.regNo}</td>
                            <td className="table-cell">
                              <span className="px-2 py-0.5 rounded-md text-xs bg-vriddhi-dark border border-vriddhi-border text-vriddhi-muted">
                                {payment.course}
                              </span>
                            </td>
                            <td className="table-cell">
                              <span className="capitalize text-vriddhi-muted">{payment.category}</span>
                            </td>
                            <td className="table-cell text-right font-medium text-slate-900 dark:text-white">
                              ₹{payment.amount.toLocaleString('en-IN')}
                            </td>
                            <td className="table-cell text-right">
                              <span className={payment.paidAmount > 0 ? 'text-green-600 dark:text-green-400 font-medium' : 'text-vriddhi-muted'}>
                                ₹{payment.paidAmount.toLocaleString('en-IN')}
                              </span>
                            </td>
                            <td className="table-cell text-center">
                              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${status.bg} ${status.color}`}>
                                <StatusIcon className="w-3 h-3" />
                                {status.label}
                              </span>
                            </td>
                            <td className="table-cell text-center text-vriddhi-muted">
                              {payment.dueDate}
                            </td>
                            <td className="table-cell text-center">
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  onClick={() => { setSelectedPayment(payment); setModalMode('detail') }}
                                  className="p-1.5 hover:bg-slate-500/10 dark:hover:bg-white/10 rounded-lg transition-colors"
                                  title="View Details"
                                >
                                  <Eye className="w-4 h-4 text-vriddhi-muted" />
                                </button>
                                {(payment.status === 'pending' || payment.status === 'overdue' || payment.status === 'partial') && (
                                  <button
                                    onClick={() => { setSelectedPayment(payment); setModalMode('collect') }}
                                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-green-500/15 text-green-700 dark:text-green-400 hover:bg-green-500/25 transition-colors"
                                    title="Record a payment against this fee"
                                  >
                                    <CreditCard className="w-3.5 h-3.5" /> Collect
                                  </button>
                                )}
                                {payment.paidAmount > 0 && (
                                  <button
                                    onClick={() => downloadLatestReceipt(payment)}
                                    disabled={downloadingId === payment.id}
                                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-vriddhi-accent/15 text-vriddhi-accent hover:bg-vriddhi-accent/25 transition-colors disabled:opacity-50"
                                    title="Download the latest receipt (PDF)"
                                  >
                                    {downloadingId === payment.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />} Receipt
                                  </button>
                                )}
                                {(payment.status === 'pending' || payment.status === 'overdue') && (
                                  <button
                                    onClick={() => { setSelectedPayment(payment); setModalMode('waive') }}
                                    className="p-1.5 hover:bg-purple-500/20 rounded-lg transition-colors"
                                    title="Waive Fee"
                                  >
                                    <XCircle className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                                  </button>
                                )}
                                <button
                                  onClick={() => setExpandedRow(expandedRow === payment.id ? null : payment.id)}
                                  className="p-1.5 hover:bg-slate-500/10 dark:hover:bg-white/10 rounded-lg transition-colors"
                                >
                                  {expandedRow === payment.id ? (
                                    <ChevronUp className="w-4 h-4 text-vriddhi-muted" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4 text-vriddhi-muted" />
                                  )}
                                </button>
                              </div>
                            </td>
                          </tr>
                          {expandedRow === payment.id && (
                            <tr>
                              <td colSpan={9} className="px-6 py-4 bg-vriddhi-dark/20">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                  <div>
                                    <p className="text-[10px] text-vriddhi-muted uppercase tracking-wider">Remaining</p>
                                    <p className="text-sm font-bold text-amber-600 dark:text-amber-400">₹{remaining.toLocaleString('en-IN')}</p>
                                  </div>
                                  {payment.paidDate && (
                                    <div>
                                      <p className="text-[10px] text-vriddhi-muted uppercase tracking-wider">Paid Date</p>
                                      <p className="text-sm text-slate-900 dark:text-white">{payment.paidDate}</p>
                                    </div>
                                  )}
                                  {payment.paymentMode && (
                                    <div>
                                      <p className="text-[10px] text-vriddhi-muted uppercase tracking-wider">Payment Mode</p>
                                      <p className="text-sm text-slate-900 dark:text-white capitalize">{payment.paymentMode}</p>
                                    </div>
                                  )}
                                  {payment.transactionId && (
                                    <div>
                                      <p className="text-[10px] text-vriddhi-muted uppercase tracking-wider">Transaction ID</p>
                                      <p className="text-sm text-slate-900 dark:text-white font-mono">{payment.transactionId}</p>
                                    </div>
                                  )}
                                  {payment.receiptNo && (
                                    <div>
                                      <p className="text-[10px] text-vriddhi-muted uppercase tracking-wider">Receipt No</p>
                                      <p className="text-sm text-slate-900 dark:text-white font-mono">{payment.receiptNo}</p>
                                    </div>
                                  )}
                                  {payment.remarks && (
                                    <div className="col-span-2 md:col-span-4">
                                      <p className="text-[10px] text-vriddhi-muted uppercase tracking-wider">Remarks</p>
                                      <p className="text-sm text-slate-900 dark:text-white">{payment.remarks}</p>
                                    </div>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── OVERDUE TAB ────────────────────────────────── */}
      {activeTab === 'overdue' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Overdue Count"
              value={overduePayments.length}
              icon={AlertTriangle}
              color="bg-red-500 text-red-600 dark:text-red-400"
              loading={loading}
            />
            <StatCard
              label="Overdue Amount"
              value={`₹${overduePayments.reduce((sum, p) => sum + Math.max(0, p.amount - p.paidAmount), 0).toLocaleString('en-IN')}`}
              icon={DollarSign}
              color="bg-red-500 text-red-600 dark:text-red-400"
              loading={loading}
            />
            <StatCard
              label="Students Affected"
              value={new Set(overduePayments.map(p => p.studentId)).size}
              icon={Users}
              color="bg-amber-500 text-amber-600 dark:text-amber-400"
              loading={loading}
            />
            <StatCard
              label="Avg Overdue"
              value={`₹${overduePayments.length ? Math.round(overduePayments.reduce((sum, p) => sum + Math.max(0, p.amount - p.paidAmount), 0) / overduePayments.length).toLocaleString('en-IN') : 0}`}
              icon={TrendingUp}
              color="bg-blue-500 text-blue-600 dark:text-blue-400"
              loading={loading}
            />
          </div>

          <div className="glass-card overflow-hidden">
            <div className="p-4 border-b border-vriddhi-border">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
                Overdue Payments
              </h3>
            </div>
            {loading ? (
              <div className="h-[300px] flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-vriddhi-muted" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-vriddhi-border">
                      <th className="table-header">Student</th>
                      <th className="table-header">Reg No</th>
                      <th className="table-header">Course</th>
                      <th className="table-header">Category</th>
                      <th className="table-header text-right">Amount</th>
                      <th className="table-header text-center">Due Date</th>
                      <th className="table-header text-center">Days Overdue</th>
                      <th className="table-header text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overduePayments.map((payment) => {
                      const daysOverdue = Math.max(0, Math.floor((new Date().getTime() - new Date(payment.dueDate).getTime()) / (1000 * 60 * 60 * 24)))
                      return (
                        <tr key={payment.id} className="hover:bg-vriddhi-dark/30 transition-colors">
                          <td className="table-cell">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center">
                                <span className="text-xs font-bold text-red-600 dark:text-red-400">
                                  {payment.studentName.split(' ').map(n => n[0]).join('')}
                                </span>
                              </div>
                              <span className="font-medium text-slate-900 dark:text-white">{payment.studentName}</span>
                            </div>
                          </td>
                          <td className="table-cell text-vriddhi-muted">{payment.regNo}</td>
                          <td className="table-cell">
                            <span className="px-2 py-0.5 rounded-md text-xs bg-vriddhi-dark border border-vriddhi-border text-vriddhi-muted">
                              {payment.course}
                            </span>
                          </td>
                          <td className="table-cell">
                            <span className="capitalize text-vriddhi-muted">{payment.category}</span>
                          </td>
                          <td className="table-cell text-right font-bold text-red-600 dark:text-red-400">
                            ₹{Math.max(0, payment.amount - payment.paidAmount).toLocaleString('en-IN')}
                          </td>
                          <td className="table-cell text-center text-vriddhi-muted">{payment.dueDate}</td>
                          <td className="table-cell text-center">
                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-500/15 text-red-600 dark:text-red-400">
                              {daysOverdue} days
                            </span>
                          </td>
                          <td className="table-cell text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => { setSelectedPayment(payment); setModalMode('collect') }}
                                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-green-500/15 text-green-600 dark:text-green-400 hover:bg-green-500/25 transition-colors"
                              >
                                Collect
                              </button>
                              <button
                                onClick={() => { setSelectedPayment(payment); setModalMode('waive') }}
                                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-purple-500/15 text-purple-600 dark:text-purple-400 hover:bg-purple-500/25 transition-colors"
                              >
                                Waive
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      {modalMode === 'collect' && selectedPayment && (
        <CollectPaymentModal
          payment={selectedPayment}
          onClose={() => { setModalMode(null); setSelectedPayment(null) }}
          onCollect={handleCollect}
          onApplyDiscount={handleApplyDiscount}
          paymentModes={paymentModes}
        />
      )}
      {modalMode === 'waive' && selectedPayment && (
        <WaiveFeeModal
          payment={selectedPayment}
          onClose={() => { setModalMode(null); setSelectedPayment(null) }}
          onWaive={handleWaive}
        />
      )}
      {modalMode === 'detail' && selectedPayment && (
        <PaymentDetailModal
          payment={selectedPayment}
          onClose={() => { setModalMode(null); setSelectedPayment(null) }}
          onVerifyProof={handleVerifyProof}
          branding={branding}
          onCollect={() => setModalMode('collect')}
        />
      )}
      {showRecordPayment && (
        <RecordPaymentModal
          students={students}
          structures={feeStructures}
          loadError={loadError}
          onRetry={refreshData}
          onClose={() => setShowRecordPayment(false)}
          onPick={(payment) => { setShowRecordPayment(false); setSelectedPayment(payment); setModalMode('collect') }}
          onCreateInvoice={async (input) => {
            const created = await createFeePayment(input)
            if (!created) showError('Could not create the fee entry.')
            return created
          }}
        />
      )}
      {receiptReady && (
        <ReceiptReadyModal
          payment={receiptReady.payment}
          result={receiptReady.result}
          onClose={() => setReceiptReady(null)}
          onDownload={async () => {
            try {
              await downloadTxnReceipt(receiptReady.payment, { ...receiptReady.result, submissionStatus: 'recorded' })
            } catch {
              showError('Could not generate the receipt PDF.')
            }
          }}
        />
      )}
      {showAssignment && (
        <FeeAssignmentModal
          students={students}
          structures={feeStructures}
          loadError={loadError}
          onRetry={refreshData}
          onClose={() => setShowAssignment(false)}
          onSubmit={handleCreateInvoice}
        />
      )}
      {showStructure && (
        <FeeStructureModal
          onClose={() => setShowStructure(false)}
          onSubmit={handleCreateStructure}
        />
      )}
    </div>
  )
}

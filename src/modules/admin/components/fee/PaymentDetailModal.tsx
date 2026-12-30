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
import { FEE_CATEGORY_OPTIONS, STATUS_CONFIG, SUBMISSION_BADGES } from './feeConstants';
import { isReceiptable } from './FeeShared';

export function PaymentDetailModal({
  payment, onClose, onVerifyProof, branding, onCollect,
}: {
  payment: FeePayment
  onClose: () => void
  onVerifyProof?: (transactionId: string, decision: 'approve' | 'reject') => Promise<void>
  branding?: BrandingSettings
  onCollect?: () => void
}) {
  const status = STATUS_CONFIG[payment.status]
  const StatusIcon = status.icon
  const [transactions, setTransactions] = useState<FeeTransaction[]>([])
  const [loadingTxns, setLoadingTxns] = useState(true)
  const [reviewing, setReviewing] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setLoadingTxns(true)
    fetchFeeTransactions(payment.id)
      .then(rows => { if (active) setTransactions(rows) })
      .catch(() => { if (active) setTransactions([]) })
      .finally(() => { if (active) setLoadingTxns(false) })
    return () => { active = false }
  }, [payment.id])

  const review = async (transactionId: string, decision: 'approve' | 'reject') => {
    if (!onVerifyProof) return
    setReviewing(transactionId)
    try {
      await onVerifyProof(transactionId, decision)
      setTransactions(await fetchFeeTransactions(payment.id))
    } catch {
      /* parent surfaces the toast */
    } finally {
      setReviewing(null)
    }
  }

  const downloadReceipt = async (txn: FeeTransaction) => {
    try {
      await downloadReceiptPdf(buildReceiptModel({
        payment,
        transaction: txn,
        branding,
        discountTotal: payment.discountTotal,
        lateFine: payment.lateFine,
        remarks: txn.remarks || undefined,
      }))
    } catch {
      /* rendering is best-effort */
    }
  }

  const receiptTxns = transactions.filter(isReceiptable)
  const canCollect = payment.status === 'pending' || payment.status === 'overdue' || payment.status === 'partial'

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-card w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 z-10 bg-vriddhi-card flex items-center justify-between p-6 border-b border-vriddhi-border">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Receipt className="w-5 h-5 text-vriddhi-accent" />
            Payment Details
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-500/10 dark:hover:bg-white/10 rounded-lg transition-colors">
            <X className="w-5 h-5 text-vriddhi-muted" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          {(receiptTxns.length > 0 || (onCollect && canCollect)) && (
            <div className="flex flex-wrap gap-2">
              {receiptTxns.length > 0 && (
                <button
                  onClick={() => downloadReceipt(receiptTxns[0])}
                  className="flex-1 min-w-[160px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white bg-vriddhi-accent hover:bg-teal-600 transition-colors"
                >
                  <Download className="w-4 h-4" /> Download latest receipt
                </button>
              )}
              {onCollect && canCollect && (
                <button
                  onClick={onCollect}
                  className="flex-1 min-w-[160px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-green-500/15 text-green-700 dark:text-green-400 hover:bg-green-500/25 transition-colors"
                >
                  <CreditCard className="w-4 h-4" /> Record payment
                </button>
              )}
            </div>
          )}
          <div className="flex items-center justify-between p-4 bg-vriddhi-dark/50 rounded-xl border border-vriddhi-border">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full ${status.bg} flex items-center justify-center`}>
                <StatusIcon className={`w-5 h-5 ${status.color}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">{payment.studentName}</p>
                <p className="text-xs text-vriddhi-muted">{payment.regNo}</p>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${status.bg} ${status.color}`}>
              {status.label}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-vriddhi-dark/30 rounded-lg">
              <p className="text-xs text-vriddhi-muted">Course</p>
              <p className="text-sm font-medium text-slate-900 dark:text-white">{payment.course}</p>
            </div>
            <div className="p-3 bg-vriddhi-dark/30 rounded-lg">
              <p className="text-xs text-vriddhi-muted">Batch</p>
              <p className="text-sm font-medium text-slate-900 dark:text-white">{payment.batch}</p>
            </div>
            <div className="p-3 bg-vriddhi-dark/30 rounded-lg">
              <p className="text-xs text-vriddhi-muted">Category</p>
              <p className="text-sm font-medium text-slate-900 dark:text-white capitalize">{payment.category}</p>
            </div>
            <div className="p-3 bg-vriddhi-dark/30 rounded-lg">
              <p className="text-xs text-vriddhi-muted">Due Date</p>
              <p className="text-sm font-medium text-slate-900 dark:text-white">{payment.dueDate}</p>
            </div>
            <div className="p-3 bg-vriddhi-dark/30 rounded-lg">
              <p className="text-xs text-vriddhi-muted">Total Amount</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">₹{payment.amount.toLocaleString('en-IN')}</p>
            </div>
            <div className="p-3 bg-vriddhi-dark/30 rounded-lg">
              <p className="text-xs text-vriddhi-muted">Paid Amount</p>
              <p className={`text-sm font-bold ${payment.paidAmount > 0 ? 'text-green-600 dark:text-green-400' : 'text-vriddhi-muted'}`}>
                ₹{payment.paidAmount.toLocaleString('en-IN')}
              </p>
            </div>
            {payment.paidDate && (
              <div className="p-3 bg-vriddhi-dark/30 rounded-lg">
                <p className="text-xs text-vriddhi-muted">Paid Date</p>
                <p className="text-sm font-medium text-slate-900 dark:text-white">{payment.paidDate}</p>
              </div>
            )}
            {payment.paymentMode && (
              <div className="p-3 bg-vriddhi-dark/30 rounded-lg">
                <p className="text-xs text-vriddhi-muted">Payment Mode</p>
                <p className="text-sm font-medium text-slate-900 dark:text-white capitalize">{payment.paymentMode}</p>
              </div>
            )}
            {payment.transactionId && (
              <div className="p-3 bg-vriddhi-dark/30 rounded-lg">
                <p className="text-xs text-vriddhi-muted">Transaction ID</p>
                <p className="text-sm font-medium text-slate-900 dark:text-white font-mono">{payment.transactionId}</p>
              </div>
            )}
            {payment.receiptNo && (
              <div className="p-3 bg-vriddhi-dark/30 rounded-lg">
                <p className="text-xs text-vriddhi-muted">Receipt No</p>
                <p className="text-sm font-medium text-slate-900 dark:text-white font-mono">{payment.receiptNo}</p>
              </div>
            )}
            {payment.remarks && (
              <div className="p-3 bg-vriddhi-dark/30 rounded-lg col-span-2">
                <p className="text-xs text-vriddhi-muted">Remarks</p>
                <p className="text-sm text-slate-900 dark:text-white">{payment.remarks}</p>
              </div>
            )}
          </div>

          {payment.screenshotUrl && (
            <div>
              <p className="text-xs text-vriddhi-muted mb-2">Latest payment screenshot</p>
              <a href={payment.screenshotUrl} target="_blank" rel="noreferrer" className="block rounded-xl overflow-hidden border border-vriddhi-border">
                <img src={payment.screenshotUrl} alt="Payment proof" className="w-full max-h-56 object-contain bg-black/20" />
              </a>
            </div>
          )}

          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              <FileText className="w-4 h-4 text-vriddhi-accent" /> Payment history
            </p>
            {loadingTxns ? (
              <div className="flex items-center gap-2 text-sm text-vriddhi-muted py-3">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading…
              </div>
            ) : transactions.length === 0 ? (
              <p className="text-sm text-vriddhi-muted py-2">No payments recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {transactions.map(txn => {
                  const badge = txn.submissionStatus ? SUBMISSION_BADGES[txn.submissionStatus] : undefined
                  return (
                    <div key={txn.id} className="p-3 rounded-xl border border-vriddhi-border bg-vriddhi-dark/30 flex gap-3">
                      {txn.screenshotUrl ? (
                        <a href={txn.screenshotUrl} target="_blank" rel="noreferrer" className="shrink-0">
                          <img src={txn.screenshotUrl} alt="Proof" className="w-14 h-14 rounded-lg object-cover border border-vriddhi-border" />
                        </a>
                      ) : (
                        <div className="w-14 h-14 rounded-lg bg-vriddhi-dark border border-vriddhi-border flex items-center justify-center shrink-0">
                          <ImageIcon className="w-5 h-5 text-vriddhi-muted/50" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-sm font-bold ${txn.type === 'discount' ? 'text-purple-600 dark:text-purple-400' : 'text-slate-900 dark:text-white'}`}>
                            {txn.type === 'discount' ? '− ' : ''}₹{txn.amount.toLocaleString('en-IN')}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {badge && <span className={`text-[10px] px-2 py-0.5 rounded-full ${badge.className}`}>{badge.label}</span>}
                            {isReceiptable(txn) && (
                              <button
                                onClick={() => downloadReceipt(txn)}
                                title="Download receipt PDF"
                                className="flex items-center gap-1 text-[11px] px-2 py-1 rounded-lg bg-vriddhi-accent/15 text-vriddhi-accent hover:bg-vriddhi-accent/25 transition-colors"
                              >
                                <Download className="w-3.5 h-3.5" /> Receipt
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-vriddhi-muted capitalize">
                          {txn.type === 'waiver' ? 'Waiver' : txn.type === 'discount' ? 'Discount' : (txn.paymentMode || 'payment')} · {txn.paidOn || (txn.createdAt ? txn.createdAt.slice(0, 10) : '—')}
                        </p>
                        {(txn.transactionId || txn.receiptNo) && (
                          <p className="text-[11px] text-vriddhi-muted/80 font-mono truncate">
                            {txn.transactionId}{txn.receiptNo ? ` · ${txn.receiptNo}` : ''}
                          </p>
                        )}
                        {txn.rejectionReason && (
                          <p className="text-[11px] text-red-500 mt-0.5">{txn.rejectionReason}</p>
                        )}
                        {txn.submissionStatus === 'pending_verification' && onVerifyProof && (
                          <div className="flex gap-2 mt-2">
                            <button
                              onClick={() => review(txn.id, 'approve')}
                              disabled={reviewing === txn.id}
                              className="text-xs px-2.5 py-1 rounded-lg bg-green-500/15 text-green-600 dark:text-green-400 hover:bg-green-500/25 transition-colors flex items-center gap-1 disabled:opacity-50"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" /> Approve
                            </button>
                            <button
                              onClick={() => review(txn.id, 'reject')}
                              disabled={reviewing === txn.id}
                              className="text-xs px-2.5 py-1 rounded-lg bg-red-500/15 text-red-600 dark:text-red-400 hover:bg-red-500/25 transition-colors flex items-center gap-1 disabled:opacity-50"
                            >
                              <X className="w-3.5 h-3.5" /> Reject
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Record Payment (student picker) ───────────────────
// The finance counter usually starts from a STUDENT, not from an invoice row.
// Pick the student → pick one of their open fees (or raise a new one on the
// spot) → the regular Collect Payment form opens pre-filled.

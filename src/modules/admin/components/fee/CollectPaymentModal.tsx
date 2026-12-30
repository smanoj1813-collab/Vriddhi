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

interface CollectDetails {
  transactionId: string
  bankReference: string
  paidOn: string
  remarks: string
  screenshotUrl?: string
}

export function CollectPaymentModal({
  payment, onClose, onCollect, onApplyDiscount, paymentModes = ALL_PAYMENT_MODES,
}: {
  payment: FeePayment
  onClose: () => void
  onCollect: (amount: number, mode: PaymentMode, details: CollectDetails) => Promise<CollectPaymentResult | null>
  onApplyDiscount?: (amount: number, label: string) => Promise<boolean>
  paymentModes?: PaymentMode[]
}) {
  const [amount, setAmount] = useState(() => feeNetPayable(payment))
  const [mode, setMode] = useState<PaymentMode>(() => paymentModes[0] || 'cash')
  const [transactionId, setTransactionId] = useState(() => suggestTransactionId())
  const [paidOn, setPaidOn] = useState(() => new Date().toISOString().slice(0, 10))
  const [bankReference, setBankReference] = useState('')
  const [remarks, setRemarks] = useState('')
  const [screenshot, setScreenshot] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [discountAmount, setDiscountAmount] = useState('')
  const [discountLabel, setDiscountLabel] = useState('')
  const [applyingDiscount, setApplyingDiscount] = useState(false)

  const remaining = feeNetPayable(payment)

  const applyDiscountNow = async () => {
    const value = Number(discountAmount)
    if (!onApplyDiscount || !Number.isFinite(value) || value <= 0) {
      setError('Enter a discount amount greater than zero.')
      return
    }
    setApplyingDiscount(true)
    setError(null)
    try {
      const ok = await onApplyDiscount(value, discountLabel.trim() || 'Discount')
      if (ok) { setDiscountAmount(''); setDiscountLabel('') }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not apply the discount.')
    } finally {
      setApplyingDiscount(false)
    }
  }

  const pickScreenshot = (file: File | null) => {
    setError(null)
    if (preview) URL.revokeObjectURL(preview)
    setScreenshot(file)
    setPreview(file ? URL.createObjectURL(file) : null)
  }

  const handleSubmit = async () => {
    setError(null)
    if (amount <= 0 || amount > remaining) {
      setError('Enter an amount between ₹1 and the remaining balance.')
      return
    }
    setProcessing(true)
    try {
      let screenshotUrl: string | undefined
      if (screenshot) {
        screenshotUrl = await uploadPaymentProof(
          localStorage.getItem('vriddhi_college_id') || '',
          payment.id,
          screenshot,
        )
      }
      const success = await onCollect(amount, mode, {
        transactionId: transactionId.trim(),
        bankReference: bankReference.trim(),
        paidOn,
        remarks: remarks.trim(),
        screenshotUrl,
      })
      if (success) onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment could not be recorded. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-card w-full max-w-lg max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between p-6 border-b border-vriddhi-border">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-vriddhi-accent" />
            Record Payment
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-500/10 dark:hover:bg-white/10 rounded-lg transition-colors">
            <X className="w-5 h-5 text-vriddhi-muted" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="p-4 bg-vriddhi-dark/50 rounded-xl border border-vriddhi-border">
            <div className="flex justify-between mb-2">
              <span className="text-sm text-vriddhi-muted">Student</span>
              <span className="text-sm font-medium text-slate-900 dark:text-white">{payment.studentName}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-sm text-vriddhi-muted">Reg No</span>
              <span className="text-sm font-medium text-slate-900 dark:text-white">{payment.regNo}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-sm text-vriddhi-muted">Fee Type</span>
              <span className="text-sm font-medium text-slate-900 dark:text-white capitalize">{payment.category}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-sm text-vriddhi-muted">Total Amount</span>
              <span className="text-sm font-bold text-slate-900 dark:text-white">₹{payment.amount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-sm text-vriddhi-muted">Paid So Far</span>
              <span className="text-sm font-medium text-green-600 dark:text-green-400">₹{payment.paidAmount.toLocaleString('en-IN')}</span>
            </div>
            {(payment.discountTotal ?? 0) > 0 && (
              <div className="flex justify-between mb-2">
                <span className="text-sm text-vriddhi-muted">Discount</span>
                <span className="text-sm font-medium text-purple-600 dark:text-purple-400">− ₹{(payment.discountTotal ?? 0).toLocaleString('en-IN')}</span>
              </div>
            )}
            {(payment.lateFine ?? 0) > 0 && (
              <div className="flex justify-between mb-2">
                <span className="text-sm text-vriddhi-muted">Late fine</span>
                <span className="text-sm font-medium text-red-600 dark:text-red-400">+ ₹{(payment.lateFine ?? 0).toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-vriddhi-border">
              <span className="text-sm text-vriddhi-muted">Net Payable</span>
              <span className="text-sm font-bold text-amber-600 dark:text-amber-400">₹{remaining.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div>
            <label className="text-sm text-vriddhi-muted mb-2 block">Payment Amount (₹)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              max={remaining}
              min={1}
              className="input-field"
            />
            <div className="flex gap-2 mt-2">
              <button onClick={() => setAmount(remaining)} className="text-xs px-2 py-1 bg-vriddhi-accent/20 text-vriddhi-accent rounded-lg hover:bg-vriddhi-accent/30 transition-colors">
                Full Amount
              </button>
              <button onClick={() => setAmount(Math.floor(remaining / 2))} className="text-xs px-2 py-1 bg-vriddhi-border/50 text-vriddhi-muted rounded-lg hover:bg-vriddhi-border transition-colors">
                Half Amount
              </button>
            </div>
          </div>

          <div>
            <label className="text-sm text-vriddhi-muted mb-2 block">Payment Mode</label>
            <div className="grid grid-cols-3 gap-2">
              {(paymentModes.length ? paymentModes : ALL_PAYMENT_MODES).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium capitalize transition-all ${
                    mode === m
                      ? 'bg-vriddhi-accent text-white ring-1 ring-vriddhi-accent'
                      : 'bg-vriddhi-dark border border-vriddhi-border text-vriddhi-muted hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {m === 'netbanking' ? 'Net Banking' : m === 'dd' ? 'DD' : m}
                </button>
              ))}
            </div>
          </div>

          {onApplyDiscount && (
            <div className="p-3 rounded-xl border border-vriddhi-border bg-vriddhi-dark/30 space-y-2">
              <label className="text-sm text-vriddhi-muted block">Apply discount (category / merit / management)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(e.target.value)}
                  placeholder="Amount ₹"
                  min={1}
                  className="input-field"
                />
                <input
                  type="text"
                  value={discountLabel}
                  onChange={(e) => setDiscountLabel(e.target.value)}
                  placeholder="Reason (e.g. SC concession)"
                  className="input-field flex-1"
                />
                <button
                  type="button"
                  onClick={applyDiscountNow}
                  disabled={applyingDiscount}
                  className="px-3 py-2 rounded-xl text-xs font-medium text-white bg-purple-600 hover:bg-purple-700 transition-colors disabled:opacity-50 whitespace-nowrap"
                >
                  {applyingDiscount ? 'Applying…' : 'Apply'}
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="text-sm text-vriddhi-muted mb-2 block">Transaction / Reference ID</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="Bank / UPI reference"
                className="input-field font-mono"
              />
              <button
                type="button"
                onClick={() => setTransactionId(suggestTransactionId())}
                title="Generate a new reference"
                className="px-3 rounded-xl border border-vriddhi-border text-vriddhi-muted hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-vriddhi-muted/70 mt-1">Auto-filled — overwrite with the real reference from the bank/UPI receipt.</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-vriddhi-muted mb-2 block">Bank Reference (optional)</label>
              <input
                type="text"
                value={bankReference}
                onChange={(e) => setBankReference(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="text-sm text-vriddhi-muted mb-2 block">Paid On</label>
              <input
                type="date"
                value={paidOn}
                onChange={(e) => setPaidOn(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-vriddhi-muted mb-2 block">Payment Screenshot (optional)</label>
            {preview ? (
              <div className="relative rounded-xl overflow-hidden border border-vriddhi-border">
                <img src={preview} alt="Payment proof preview" className="w-full max-h-48 object-contain bg-black/20" />
                <button
                  type="button"
                  onClick={() => pickScreenshot(null)}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white hover:bg-black/80 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center gap-2 p-5 rounded-xl border border-dashed border-vriddhi-border cursor-pointer hover:border-vriddhi-accent/50 transition-colors">
                <Upload className="w-6 h-6 text-vriddhi-muted" />
                <span className="text-sm text-vriddhi-muted">Click to upload a payment screenshot</span>
                <span className="text-[11px] text-vriddhi-muted/60">PNG, JPG, WEBP or GIF · up to 5 MB</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => pickScreenshot(e.target.files?.[0] ?? null)}
                />
              </label>
            )}
          </div>

          <div>
            <label className="text-sm text-vriddhi-muted mb-2 block">Remarks (optional)</label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              rows={2}
              className="input-field"
              placeholder="Note for the receipt / audit trail"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-600 dark:text-red-400">
              {error}
            </div>
          )}
        </div>
        <div className="p-6 border-t border-vriddhi-border flex gap-3">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-vriddhi-muted bg-vriddhi-dark border border-vriddhi-border hover:bg-vriddhi-border/50 transition-colors">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={processing || amount <= 0 || amount > remaining}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-white bg-vriddhi-accent hover:bg-teal-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            {processing ? 'Recording…' : 'Record Payment'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Waive Fee Modal ───────────────────────────────────

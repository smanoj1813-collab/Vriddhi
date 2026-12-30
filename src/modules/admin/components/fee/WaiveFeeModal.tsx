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
import { SUBMISSION_BADGES } from './feeConstants';
import { isReceiptable } from './FeeShared';

export function WaiveFeeModal({
  payment, onClose, onWaive
}: {
  payment: FeePayment
  onClose: () => void
  onWaive: (remarks: string) => Promise<boolean>
}) {
  const [remarks, setRemarks] = useState('')
  const [processing, setProcessing] = useState(false)

  const handleSubmit = async () => {
    setProcessing(true)
    try {
      const success = await onWaive(remarks || 'Fee waived by admin')
      if (success) onClose()
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-card w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-vriddhi-border">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <XCircle className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            Waive Fee
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-500/10 dark:hover:bg-white/10 rounded-lg transition-colors">
            <X className="w-5 h-5 text-vriddhi-muted" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="p-4 bg-purple-500/10 rounded-xl border border-purple-500/20">
            <p className="text-sm text-purple-600 dark:text-purple-300">
              You are about to waive <span className="font-bold">₹{payment.amount.toLocaleString('en-IN')}</span> for{' '}
              <span className="font-bold">{payment.studentName}</span> ({payment.regNo}).
            </p>
          </div>
          <div>
            <label className="text-sm text-vriddhi-muted mb-2 block">Remarks (optional)</label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Reason for waiver..."
              rows={3}
              className="input-field resize-none"
            />
          </div>
        </div>
        <div className="p-6 border-t border-vriddhi-border flex gap-3">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-vriddhi-muted bg-vriddhi-dark border border-vriddhi-border hover:bg-vriddhi-border/50 transition-colors">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={processing}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-white bg-purple-500 hover:bg-purple-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            {processing ? 'Processing...' : 'Waive Fee'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Payment Detail Modal ────────────────────────────────
/** A transaction that represents money actually credited and so deserves a receipt. */

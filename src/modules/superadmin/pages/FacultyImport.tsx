import { errorMessage } from '@/shared/utils/errors';
import React, { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useColleges, useImportFaculty } from '../hooks/useSuperAdmin'
import { useNotification } from '../../../shared/providers/NotificationProvider'
import { Upload, ArrowLeft, Download, FileSpreadsheet, CheckCircle2, XCircle, AlertTriangle, GraduationCap } from 'lucide-react'
import CredentialsTable from '../components/CredentialsTable'
import { parseCSV, validateCSV, generateCSVTemplate, parseBoolean, normalizeEmploymentType, parseSubjects } from '../../../shared/utils/parseCSV'
import type { ValidationResult } from '../../../shared/utils/parseCSV'
import ImportExports from '../components/ImportExports'
import ImportProgressOverlay from '../components/ImportProgressOverlay'
import { useBlockUnload } from '../../../shared/hooks/useBlockUnload'
import type { BatchProgress } from '../../../shared/utils/batchedImport'
import type { College, ImportResult } from '../api/superAdminApi'

const FacultyImport: React.FC = () => {
  const navigate = useNavigate()
  const { showSuccess, showError } = useNotification()
  const [file, setFile] = useState<File | null>(null)
  const [previewData, setPreviewData] = useState<Record<string, string>[]>([])
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [selectedCollege, setSelectedCollege] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [parseWarnings, setParseWarnings] = useState<string[]>([])
  const [validationErrors, setValidationErrors] = useState<string[]>([])
  // Kept so rows rejected before sending can still be exported afterwards.
  const [preflight, setPreflight] = useState<ValidationResult | null>(null)
  const [selectedCollegeName, setSelectedCollegeName] = useState('')
  const [selectedCollegeCode, setSelectedCollegeCode] = useState('')
  // Credential delivery: 'temp-password' shows a one-time password the importer
  // hands over; 'reset-email' shows nothing and instead emails a reset link.
  const [deliveryMode, setDeliveryMode] = useState<'temp-password' | 'reset-email'>('temp-password')
  // What to do with faculty who already have an account in this college.
  const [onExisting, setOnExisting] = useState<'skip' | 'reset'>('skip')
  // Live batch progress. Rows go up in batches because one request cannot stay
  // open for the minutes a large upload takes.
  const [progress, setProgress] = useState<BatchProgress | null>(null)

  const { data: collegesData, isLoading: collegesLoading } = useColleges({ status: 'all' })
  const importFaculty = useImportFaculty()

  const colleges = collegesData?.items || []

  // Closing or reloading the tab mid-import would discard the response — and
  // with it every password the backend has already generated.
  useBlockUnload(isProcessing)

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = e.target.files?.[0]
    if (!uploadedFile) return

    setFile(uploadedFile)
    setImportResult(null)
    setParseWarnings([])
    setValidationErrors([])

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string
        const parsed = parseCSV(text, 'faculty')
        setParseWarnings(parsed.warnings)
        setPreviewData(parsed.rows)

        const validation = validateCSV(parsed, 'faculty')
        setValidationErrors(validation.errors)
        setPreflight(validation)

        if (validation.validRows.length === 0 && parsed.rows.length > 0) {
          showError(`All ${parsed.rows.length} rows have validation errors. Check the error list below.`)
        }
      } catch (err) {
        showError(errorMessage(err) === 'Unknown error' ? 'Failed to parse CSV' : errorMessage(err))
        setPreviewData([])
      }
    }
    reader.readAsText(uploadedFile)
  }, [showError])

  const handleCollegeChange = (collegeId: string) => {
    setSelectedCollege(collegeId)
    const college = colleges.find((c: College) => c.id === collegeId)
    setSelectedCollegeName(college?.name || '')
    setSelectedCollegeCode(college?.code || '')
  }

  const handleImport = async () => {
    if (!selectedCollege) {
      showError('Please select a target college')
      return
    }
    if (previewData.length === 0) {
      showError('No valid data to import')
      return
    }

    setIsProcessing(true)
    setProgress(null)
    try {
      const parsed = { headers: [], rows: previewData, rowCount: previewData.length, mappedHeaders: {}, unknownHeaders: [], warnings: [] }
      const validation = validateCSV(parsed, 'faculty')

      if (validation.validRows.length === 0) {
        showError('No valid rows to import. Please fix the errors shown above.')
        setIsProcessing(false)
        return
      }

      const facultyData = validation.validRows.map((row: Record<string, string>) => {
        const branches = Array.from(new Set([
          ...(row.department ? [row.department.trim()] : []),
          ...parseSubjects(row.branches || ''),
        ].filter(Boolean)))
        return {
          facultyId: row.facultyId,
          firstName: row.firstName,
          lastName: row.lastName || '',
          email: row.email,
          phone: row.phone || '',
          gender: row.gender || '',
          // Tenancy always comes from the selected college — never from the CSV
          // and never from a hardcoded default. A row-level code that differs
          // from the selected college is exactly how faculty ended up labelled
          // with one college while linked (collegeId) to another.
          collegeCode: selectedCollegeCode,
          collegeName: selectedCollegeName,
          department: branches[0] || '',
          branches,
          designation: row.designation || '',
          employmentType: (row.employmentType ? normalizeEmploymentType(row.employmentType) : 'FULL_TIME') as 'FULL_TIME' | 'PART_TIME' | 'VISITING' | 'ADJUNCT',
          joiningDate: row.joiningDate || '',
          qualification: row.qualification || '',
          specialization: row.specialization || '',
          subjectsUG: parseSubjects(row.subjectsUG || ''),
          subjectsPG: parseSubjects(row.subjectsPG || ''),
          experienceYears: row.experienceYears ? parseFloat(row.experienceYears) : 0,
          isHOD: parseBoolean(row.isHOD || ''),
          profilePhotoUrl: row.profilePhotoUrl || '',
          // Guest/P&T contract columns (G5): rate + contract window, only
          // meaningful for non-full-time rows.
          ...(row.guestPeriodRate || row.guestContractStart || row.guestContractEnd
            ? {
                guestContract: {
                  ...(row.guestContractStart ? { startDate: row.guestContractStart } : {}),
                  ...(row.guestContractEnd ? { endDate: row.guestContractEnd } : { endDate: null }),
                  periodRate: row.guestPeriodRate ? Number(row.guestPeriodRate) || 0 : 0,
                },
              }
            : {}),
        }
      })

      const result = await importFaculty.mutateAsync({
        collegeId: selectedCollege,
        faculty: facultyData,
        deliveryMode,
        onExisting,
        onProgress: setProgress,
      })

      setImportResult(result)
      const skippedNote = result.skipped ? `, ${result.skipped} already had accounts and were left unchanged` : ''
      showSuccess(`Successfully provisioned ${result.success} faculty account(s)${skippedNote}`)
    } catch (err) {
      showError(errorMessage(err) === 'Unknown error' ? 'Import failed' : errorMessage(err))
    } finally {
      setIsProcessing(false)
      setProgress(null)
    }
  }

  const downloadTemplate = () => {
    const csv = generateCSVTemplate('faculty')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'Vriddhi_Faculty_Bulk_Upload_Template.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-500 dark:text-slate-400" />
          </button>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <GraduationCap className="w-6 h-6 text-amber-600 dark:text-amber-400" />
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Import Faculty</h1>
            </div>
            <p className="text-slate-600 dark:text-slate-400 text-sm">Bulk import faculty members from CSV file</p>
          </div>
        </div>
        <button onClick={downloadTemplate} className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition-colors">
          <Download className="w-4 h-4" /> Download Template
        </button>
      </div>

      {/* Credential delivery options */}
      <div className="glass-card p-5 mb-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm text-slate-700 dark:text-slate-300 mb-2">Credential delivery</label>
          <select
            value={deliveryMode}
            onChange={e => setDeliveryMode(e.target.value as 'temp-password' | 'reset-email')}
            className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2.5 text-slate-900 dark:text-white"
          >
            <option value="temp-password">Generate a one-time password (shown here once)</option>
            <option value="reset-email">Password-reset link (no shared secret)</option>
          </select>
          <p className="mt-1 text-xs text-slate-500">
            Recommended: the reset-link flow means nobody in the college has to know or store a password.
          </p>
        </div>
        <div>
          <label className="block text-sm text-slate-700 dark:text-slate-300 mb-2">If the account already exists</label>
          <select
            value={onExisting}
            onChange={e => setOnExisting(e.target.value as 'skip' | 'reset')}
            className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2.5 text-slate-900 dark:text-white"
          >
            <option value="skip">Leave it alone (report as “already existing”)</option>
            <option value="reset">Reset its password and re-issue claims</option>
          </select>
          <p className="mt-1 text-xs text-slate-500">
            “Reset” signs that person out everywhere and hands you a fresh credential — use it when a
            faculty member cannot log in and the old password is lost.
          </p>
        </div>
      </div>

      {/* College Selection */}
      <div className="glass-card p-5 mb-6">
        <label className="block text-sm text-slate-600 dark:text-slate-400 mb-2">Select Target College</label>
        <select
          value={selectedCollege}
          onChange={e => handleCollegeChange(e.target.value)}
          className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500"
        >
          <option value="">{collegesLoading ? 'Loading colleges...' : 'Select a college...'}</option>
          {colleges.map((college: College) => (
            <option key={college.id} value={college.id}>{college.name} ({college.code})</option>
          ))}
        </select>
        {colleges.length === 0 && !collegesLoading && (
          <p className="mt-2 text-xs text-yellow-600 dark:text-yellow-400">No colleges found. Please create a college first.</p>
        )}
      </div>

      {/* File Upload */}
      <div className="glass-card p-5 mb-6">
        <label className="block text-sm text-slate-600 dark:text-slate-400 mb-2">Upload CSV File</label>
        <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-8 text-center hover:border-amber-500 transition-colors">
          <FileSpreadsheet className="w-10 h-10 text-slate-500 mx-auto mb-3" />
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Drag and drop or click to upload</p>
          <p className="text-xs text-slate-500 mb-3">
            Supports: Faculty ID, First Name, Last Name, Email, Phone, Gender, College Code, Department, Designation, Employment Type, Joining Date, Qualification, Specialization, Subjects UG, Subjects PG, Experience, Is HOD
          </p>
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            className="hidden"
            id="csv-upload"
          />
          <label htmlFor="csv-upload" className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-slate-900 dark:text-white rounded-lg cursor-pointer transition-colors">
            <Upload className="w-4 h-4" /> Select File
          </label>
          {file && <p className="mt-3 text-sm text-emerald-600 dark:text-emerald-400">{file.name}</p>}
        </div>
      </div>

      {/* Parse Warnings */}
      {parseWarnings.length > 0 && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
            <p className="text-sm font-medium text-yellow-600 dark:text-yellow-400">CSV Parsing Notes</p>
          </div>
          <ul className="space-y-1">
            {parseWarnings.map((err, i) => (
              <li key={i} className="text-xs text-yellow-400/80">{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
            <p className="text-sm font-medium text-red-600 dark:text-red-400">Validation Errors ({validationErrors.length})</p>
          </div>
          <div className="max-h-40 overflow-y-auto">
            <ul className="space-y-1">
              {validationErrors.map((err, i) => (
                <li key={i} className="text-xs text-red-400/80">{err}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Preview */}
      {previewData.length > 0 && (
        <div className="glass-card overflow-hidden mb-6">
          <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Preview ({previewData.length} rows)</h2>
            <div className="flex items-center gap-3">
              {validationErrors.length > 0 && (
                <span className="text-xs text-red-600 dark:text-red-400">{validationErrors.length} errors found</span>
              )}
              <button
                onClick={handleImport}
                disabled={isProcessing || !selectedCollege || validationErrors.length === previewData.length}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-lg transition-colors"
              >
                {isProcessing ? 'Importing...' : 'Import Faculty'}
              </button>
            </div>
          </div>
          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800">
                <tr className="text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                  <th className="text-left px-4 py-3 font-medium">Faculty ID</th>
                  <th className="text-left px-4 py-3 font-medium">Name</th>
                  <th className="text-left px-4 py-3 font-medium">Email</th>
                  <th className="text-left px-4 py-3 font-medium">Phone</th>
                  <th className="text-left px-4 py-3 font-medium">College Code</th>
                  <th className="text-left px-4 py-3 font-medium">Primary Branch</th>
                  <th className="text-left px-4 py-3 font-medium">All Branches</th>
                  <th className="text-left px-4 py-3 font-medium">Designation</th>
                  <th className="text-left px-4 py-3 font-medium">Employment</th>
                  <th className="text-left px-4 py-3 font-medium">UG Subjects</th>
                  <th className="text-left px-4 py-3 font-medium">PG Subjects</th>
                  <th className="text-center px-4 py-3 font-medium">HOD</th>
                </tr>
              </thead>
              <tbody>
                {previewData.slice(0, 50).map((row, i) => {
                  const hasError = validationErrors.some(e => e.includes(`Row ${i + 2}:`))
                  return (
                    <tr key={i} className={`border-b border-slate-100 dark:border-slate-800 ${hasError ? 'bg-red-500/5' : ''}`}>
                      <td className="px-4 py-2 text-slate-600 dark:text-slate-400 font-mono text-xs">{row.facultyId || '—'}</td>
                      <td className="px-4 py-2 text-slate-900 dark:text-white">
                        {row.firstName || ''} {row.lastName || ''}
                        {!row.firstName && !row.lastName && '—'}
                      </td>
                      <td className="px-4 py-2 text-slate-700 dark:text-slate-300">{row.email || '—'}</td>
                      <td className="px-4 py-2 text-slate-600 dark:text-slate-400">{row.phone || '—'}</td>
                      <td className="px-4 py-2 text-slate-600 dark:text-slate-400">{row.collegeCode || selectedCollegeCode || '—'}</td>
                      <td className="px-4 py-2 text-slate-600 dark:text-slate-400">{row.department || parseSubjects(row.branches || '')[0] || '—'}</td>
                      <td className="px-4 py-2 text-slate-600 dark:text-slate-400">{row.branches || row.department || '—'}</td>
                      <td className="px-4 py-2 text-slate-600 dark:text-slate-400">{row.designation || '—'}</td>
                      <td className="px-4 py-2 text-slate-600 dark:text-slate-400">{row.employmentType || '—'}</td>
                      <td className="px-4 py-2 text-slate-600 dark:text-slate-400 text-xs">{row.subjectsUG || '—'}</td>
                      <td className="px-4 py-2 text-slate-600 dark:text-slate-400 text-xs">{row.subjectsPG || '—'}</td>
                      <td className="px-4 py-2 text-center">
                        {parseBoolean(row.isHOD || '') ? (
                          <span className="text-amber-600 dark:text-amber-400 text-xs font-medium">HOD</span>
                        ) : (
                          <span className="text-slate-600 text-xs">—</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {previewData.length > 50 && (
              <p className="text-center text-xs text-slate-500 py-3">...and {previewData.length - 50} more rows</p>
            )}
          </div>
        </div>
      )}

      {/* Import Result */}
      {importResult && (
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-4">
            {importResult.failed === 0 ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            )}
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Import Complete</h2>
          </div>
          <ImportExports
            uploadedCount={previewData.length}
            preflight={preflight}
            result={importResult}
            filePrefix="faculty"
            uploadedRows={previewData}
            idField="facultyId"
          />
          {importResult.errors && importResult.errors.length > 0 && (
            <div className="mt-4">
              <p className="text-sm text-red-600 dark:text-red-400 mb-2">Errors:</p>
              <ul className="space-y-1">
                {importResult.errors.map((err: string, i: number) => (
                  <li key={i} className="text-xs text-red-600 dark:text-red-400/80 whitespace-pre-line">{err}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Modal: blocks in-app navigation for the duration of the import. */}
      {isProcessing && <ImportProgressOverlay progress={progress} subject="faculty" />}
    </div>
  )
}

export default FacultyImport

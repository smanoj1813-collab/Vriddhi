// src/components/question-bank/QuestionPDFExport.tsx
// Export selected questions as PDF

import { errorMessage } from '@/shared/utils/errors';
import React, { useState } from 'react'
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Checkbox,
  CircularProgress,
  Alert,
  Typography,
  Box,
} from '@mui/material'
import {
  PictureAsPdf as PdfIcon,
  Download as DownloadIcon,
} from '@mui/icons-material'
import type { Question } from '../../types/questionBank'
import { downloadQuestionsPDF, type QuestionPDF } from '../../../../shared/utils/pdfDownloader'

/** Rows shown/exported here: college Questions and universal metadata rows
 *  both carry a subset of these fields (meta rows only have previewText). */
export interface ExportQuestionView {
  id: string
  text?: string
  previewText?: string
  questionText?: string
  subject?: string
  subjectId?: string
  type?: string
  questionType?: string
  difficulty?: string
  marks?: number
}

interface QuestionPDFExportProps {
  questions: ExportQuestionView[]
  title?: string
}

const QuestionPDFExport: React.FC<QuestionPDFExportProps> = ({
  questions,
  title = 'Question Bank Export',
}) => {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const handleOpen = () => {
    setOpen(true)
    setSelected(new Set(questions.map((q) => q.id)))
    setError(null)
    setNotice(null)
  }

  const handleClose = () => {
    setOpen(false)
    setError(null)
    setNotice(null)
  }

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const selectAll = () => {
    if (selected.size === questions.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(questions.map((q) => q.id)))
    }
  }

  const handleDownload = async () => {
    if (selected.size === 0) {
      setError('Please select at least one question')
      return
    }

    setLoading(true)
    setError(null)
    setNotice(null)
    try {
      const selectedIds = Array.from(selected)
      // The selected question objects are passed so the in-browser renderer
      // can take over if the server answers 503 { fallback: 'client' }.
      const pdfQuestions: QuestionPDF[] = questions.map((q) => ({
        id: q.id,
        text: q.text || q.previewText || q.questionText || '',
        type: q.type || q.questionType,
        difficulty: q.difficulty,
        subject: q.subject || q.subjectId,
        marks: q.marks,
      }))
      const result = await downloadQuestionsPDF(selectedIds, title, undefined, { questions: pdfQuestions })
      if (result.renderedBy === 'client' && result.notice) {
        setNotice(result.notice)
      } else {
        handleClose()
      }
    } catch (err) {
      setError(errorMessage(err) === 'Unknown error' ? 'Failed to download PDF' : errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        startIcon={<PdfIcon />}
        onClick={handleOpen}
      >
        Export PDF
      </Button>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>Export Questions to PDF</DialogTitle>

        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          {notice && (
            <Alert severity="info" sx={{ mb: 2 }} onClose={() => setNotice(null)}>
              {notice}
            </Alert>
          )}

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {selected.size} of {questions.length} questions selected
          </Typography>

          <Button size="small" onClick={selectAll} sx={{ mb: 1 }}>
            {selected.size === questions.length ? 'Deselect All' : 'Select All'}
          </Button>

          <List sx={{ maxHeight: 400, overflow: 'auto' }}>
            {questions.map((q) => {
              const text = q.text || q.previewText || q.questionText || '';
              const subject = q.subject || q.subjectId || 'Subject';
              const type = q.type || q.questionType || 'mcq';
              return (
                <ListItem key={q.id} dense disablePadding>
                  <Checkbox
                    edge="start"
                    checked={selected.has(q.id)}
                    onChange={() => toggleSelect(q.id)}
                  />
                  <ListItemText
                    primary={text.substring(0, 80) + (text.length > 80 ? '...' : '')}
                    secondary={`${subject} | ${type} | ${q.difficulty} | ${q.marks} marks`}
                  />
                </ListItem>
              );
            })}
          </List>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} color="inherit">
            Cancel
          </Button>
          <Button
            variant="contained"
            startIcon={loading ? <CircularProgress size={16} /> : <DownloadIcon />}
            onClick={handleDownload}
            disabled={loading || selected.size === 0}
          >
            Download PDF
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default QuestionPDFExport

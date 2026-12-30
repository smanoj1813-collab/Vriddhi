import React, { useState, useMemo, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft, FileText, CheckSquare, Square, Eye, Printer, Download,
  Send, CheckCircle, Clock, AlertTriangle, X, Sparkles, Plus, Trash2,
  Loader2, BookOpen, Calendar, Award, ChevronRight, Save, Pencil, FileUp, RotateCcw,
  Wand2, Bot, Layers, Check, RefreshCw
} from 'lucide-react'
import { useAuth } from '@/modules/auth/context/AuthContext'
import { DEFAULT_DEPARTMENT } from '@/shared/constants/academicPrograms'
import { getQuestions, linkQuestionToPaper, updateQuestion, getBatchBranchConfig, getQuestionStats } from '../../admin/api/questionBankApi'
import PaperUploadEditor from '@/shared/components/question-paper/PaperUploadEditor'
import { createPaper, generatePaper } from '../../admin/api/paperApi'
import { httpsCallable } from 'firebase/functions'
import { functions } from '@/Firebase/data'
import { getPapers } from '../../admin/services/paperAPI'
import { downloadPaperPDF } from '../../../shared/utils/pdfDownloader'
import type { Question as BankQuestion, PaperSection as BankPaperSection } from '../../admin/types/questionBank'
import PaperBuilder from '../components/PaperBuilder'
import { useFacultyCurriculum } from '../hooks/useFacultyCurriculum'
import PaperAcademicInsights from '../components/PaperAcademicInsights'
import { isSameSubject } from '@/shared/utils/curriculumMatcher'
import { isPermissionDeniedError, staleClaimMessage } from '@/shared/utils/identityClaims'
import { escapeHtml } from '@/shared/utils/pdfGenerator'
import { fetchStudentsForSession } from '../api/facultyApi'
import type { AppUser } from '@/modules/auth/context/AuthContext';

export type AssessmentType = 'C1' | 'C2' | 'C3' | 'CUSTOM'
export type CoverageMode = 'all' | 'topics' | 'units' | 'custom'

export interface BlueprintRow {
  id: string
  name: string
  questionType: 'mcq' | 'short' | 'long' | 'any'
  numQuestions: number
  marksPerQuestion: number
}

export const BLUEPRINT_PRESETS: Record<Exclude<AssessmentType, 'CUSTOM'>, BlueprintRow[]> = {
  C1: [
    { id: 'sec-a', name: 'Section A (MCQs)', questionType: 'mcq', numQuestions: 5, marksPerQuestion: 1 },
    { id: 'sec-b', name: 'Section B (Short Answers)', questionType: 'short', numQuestions: 3, marksPerQuestion: 5 },
  ],
  C2: [
    { id: 'sec-a', name: 'Section A (MCQs)', questionType: 'mcq', numQuestions: 10, marksPerQuestion: 1 },
    { id: 'sec-b', name: 'Section B (Short Answers)', questionType: 'short', numQuestions: 4, marksPerQuestion: 5 },
    { id: 'sec-c', name: 'Section C (Long Answers / Case)', questionType: 'long', numQuestions: 2, marksPerQuestion: 10 },
  ],
  C3: [
    { id: 'sec-a', name: 'Section A (MCQs)', questionType: 'mcq', numQuestions: 10, marksPerQuestion: 1 },
    { id: 'sec-b', name: 'Section B (Short Answers)', questionType: 'short', numQuestions: 6, marksPerQuestion: 5 },
    { id: 'sec-c', name: 'Section C (Long Answers / Problems)', questionType: 'long', numQuestions: 4, marksPerQuestion: 10 },
  ],
}

export const PRESET_DURATION: Record<Exclude<AssessmentType, 'CUSTOM'>, number> = { C1: 45, C2: 90, C3: 180 }

export const ASSESSMENT_LABEL: Record<AssessmentType, string> = {
  C1: 'Class Test',
  C2: 'Midterm Exam',
  C3: 'End Semester Examination',
  CUSTOM: 'Examination',
}

/** Split a section's question count into an easy/medium/hard mix (30/50/20). */
export function difficultyMixFor(n: number) {
  const easy = Math.round(n * 0.3)
  const hard = Math.round(n * 0.2)
  return { easy, medium: Math.max(0, n - easy - hard), hard }
}

export const normTopic = (v: string) => v.trim().toLowerCase()
export const normUnit = (v: unknown) => String(v ?? '').trim().toLowerCase().replace(/^(unit|module)\s*[-:]?\s*/i, '')

/** Group questions into sections by marks value — works for any blueprint. */
export function groupByMarks<T extends { marks: number }>(questions: T[]) {
  const byMarks = new Map<number, T[]>()
  questions.forEach((q) => {
    const list = byMarks.get(q.marks) || []
    list.push(q)
    byMarks.set(q.marks, list)
  })
  return [...byMarks.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([marks, qs], i) => ({
      name: `Section ${String.fromCharCode(65 + i)} (${marks} Mark${marks === 1 ? '' : 's'} each)`,
      questions: qs,
    }))
}

export interface FacultyQuestion {
  id: string
  status: string
  courseCode: string
  marks: number
  questionText: string
  topic: string
  difficulty: string
  questionType: string
  unit?: string
  tags?: string[]
  options?: string[] | Array<{ id: string; text: string }>
}

/** Loose stored-doc views for papers written by generators/uploads. */
interface StoredQuestionRow {
  topic?: string
  type?: string
  marks?: number
  text?: string
  questionText?: string
}

interface StoredSectionRow {
  questions?: StoredQuestionRow[]
}

export interface StoredPaperRow {
  id: string
  title?: string
  subject?: string
  batch?: string
  className?: string
  branch?: string
  division?: string
  totalMarks?: number
  duration?: number
  status?: string
  verificationStatus?: string
  sections?: StoredSectionRow[]
  createdBy?: string
  createdByName?: string
  createdAt?: string
  updatedAt?: string
  aiGenerated?: boolean
}

/** Message from an unknown thrown value, with the call site's fallback. */
export const errText = (err: unknown, fallback: string): string =>
  err instanceof Error && err.message ? err.message : fallback

export interface TestPaperQuestion {
  number: number
  topic: string
  type: string
  marks: number
  questionText: string
}

export interface TestPaper {
  id: string
  title: string
  subject: string
  className: string
  division: string
  totalMarks: number
  duration: number
  fileName: string
  verificationStatus: string
  questions: TestPaperQuestion[]
  createdBy: string
  createdAt: string
  submittedAt: string
  aiGenerated: boolean
  approvalRemarks?: string
}

export interface PaperSection {
  id: string
  name: string
  questions: { questionId: string; question: FacultyQuestion }[]
  totalMarks: number
}

export interface PaperPreviewHtmlParams {
  activeSubjectName: string;
  assessmentType: AssessmentType;
  assignedCourse: { courseCode?: string } | null | undefined;
  availableQuestions: FacultyQuestion[];
  customInstructions: string;
  duration: number;
  expectedMarks: number;
  paperTitle: string;
  selectedQuestions: string[];
  totalSelectedMarks: number;
  user: AppUser | null;
  withEdits: (q: FacultyQuestion) => FacultyQuestion;
}

export function buildPaperPreviewHtml({
  activeSubjectName, assessmentType, assignedCourse, availableQuestions,
  customInstructions, duration, expectedMarks, paperTitle, selectedQuestions,
  totalSelectedMarks, user, withEdits,
}: PaperPreviewHtmlParams) {
    const selected = availableQuestions.filter(q => selectedQuestions.includes(q.id)).map(withEdits)
    const sections = groupByMarks(selected)

    // All user/AI-authored values are HTML-escaped before interpolation: this
    // string is injected via dangerouslySetInnerHTML AND written to a print
    // window (same origin), so unescaped question text / instructions would be
    // a stored-XSS vector. Escaping also makes the on-screen preview match the
    // official PDF (generatePaperHTML escapes the same fields).
    let html = `
      <div style="font-family: 'Times New Roman', serif; padding: 25px; color: #111;">
        <div style="text-align: center; margin-bottom: 25px; border-bottom: 2px solid #333; padding-bottom: 15px;">
          <h1 style="font-size: 20px; font-weight: bold; margin-bottom: 4px; text-transform: uppercase;">${escapeHtml((user as unknown as { collegeName?: string } | null)?.collegeName || 'College Examination')}</h1>
          <h2 style="font-size: 16px; margin-bottom: 4px; font-weight: 600;">${escapeHtml(paperTitle || 'Examination Paper')}</h2>
          <p style="font-size: 12px; margin-bottom: 4px;"><strong>Course / Subject:</strong> ${escapeHtml(activeSubjectName)} ${assignedCourse?.courseCode ? `(${escapeHtml(assignedCourse.courseCode)})` : ''} | <strong>Assessment:</strong> ${escapeHtml(assessmentType)}</p>
          <p style="font-size: 12px; margin: 0;"><strong>Time Allowed:</strong> ${escapeHtml(duration)} Minutes &nbsp;|&nbsp; <strong>Maximum Marks:</strong> ${escapeHtml(totalSelectedMarks || expectedMarks)}</p>
          ${customInstructions ? `<p style="font-size: 11px; margin-top: 8px; font-style: italic;"><strong>General Instructions:</strong> ${escapeHtml(customInstructions)}</p>` : ''}
        </div>
    `

    let qNo = 0
    sections.forEach((section) => {
      if (section.questions.length > 0) {
        html += `<h3 style="font-size: 13px; font-weight: bold; margin-top: 20px; margin-bottom: 10px; border-bottom: 1px solid #ccc; padding-bottom: 4px;">${escapeHtml(section.name)}</h3>`
        section.questions.forEach((q) => {
          qNo += 1
          html += `
            <div style="margin-bottom: 12px; font-size: 12px;">
              <p style="margin: 0;"><strong>Q${qNo}.</strong> ${escapeHtml(q.questionText)} <span style="float: right; font-weight: bold;">[${escapeHtml(q.marks)} Mark${q.marks > 1 ? 's' : ''}]</span></p>
              <p style="font-size: 10px; color: #777; margin: 2px 0 0 20px;">Topic: ${escapeHtml(q.topic)} • Difficulty: ${escapeHtml(q.difficulty)}</p>
            </div>
          `
        })
      }
    })

    html += `</div>`
    return html
  }

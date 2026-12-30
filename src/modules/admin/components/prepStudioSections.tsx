import { mysoreLead, reviewedCurricula, reviewErrors } from '../../../../functions/src/prepCurriculum';
// src/modules/admin/components/PrepContentStudioTab.tsx
//
// Superadmin Console: Prep Content Studio (BBA, B.Com, MBA PrepInsta-style Product)
// Centrally-authored academic preparation content:
//   - BBA Subjects (1st Year, 2nd Year, Final Year)
//   - Topics with 4 structured sections: Explanation, Formulas, Tricks, How To Solve
//   - AI Draft Generation (metered via platform AI pipeline)
//   - Curator Review & Publishing State Machine
//   - Practice Pool Inspection

import { programCatalogue } from '../../../../functions/src/prepPlacement';
import { PREP_IMAGE_URLS, PROGRAMS, yearGroupLabel } from '../../prep/prepPublicShared';
import React, { useEffect, useRef, useState } from 'react';
import { errorMessage } from '@/shared/utils/errors';

import {
  BookOpen, Sparkles, Plus, Check, AlertTriangle, Loader2, RefreshCw,
  Eye, Save, Send, Database, Filter, Search, Award, FileText,
  ChevronRight, ExternalLink, HelpCircle, Layers, CheckCircle2, Circle, Trash2,
  X
} from 'lucide-react';
import {
  fetchPrepSubjects,
  fetchPrepTopics,
  fetchPrepTopic,
  generatePrepDraft,
  publishPrepTopic,
  savePrepTopic,
  savePrepSubject,
  seedPrepCatalog,
  fetchPracticeQuestions,
  fetchPrepPapers,
  savePrepPaper,
  topicSubtopics,
  effectivePrepTrack,
  type PrepPaperSummary,
  type PrepTrack,
  type PrepSubject,
  type PrepSubtopic,
  type PrepTopic,
  type PrepFormula,
  type PrepTrick,
  type PrepHowToSolve,
  type UniversalQuestion
} from '@/shared/services/prepContentService';
import { PrepVisualEditor } from './PrepVisualEditor';
import { visualProblem } from '../../../../functions/src/prepVisual';
import { visualStatus } from '@/shared/utils/prepMedia';
import { formatStreamLabel, formatDifficultyBadge } from '@/shared/utils/prepHelpers';
import CompanyPrepVisibilityPanel from '@/shared/components/prep/CompanyPrepVisibilityPanel';
import CourseAssignmentPanel from '@/shared/components/courses/CourseAssignmentPanel';
import PyqAssignmentPanel from '@/shared/components/pyq/PyqAssignmentPanel';
import { useColleges } from '@/modules/superadmin/hooks/useSuperAdmin';
import { errText } from './prepStudioHelpers';

const PAPER_SEED_TEMPLATE = `{
  "id": "bcu-bcom-3-corporate-accounting-2024-11",
  "program": "bcom",
  "university": "bcu",
  "scheme": "NEP 2021-22 onwards (F+R)",
  "semester": 3,
  "subject": "Corporate Accounting",
  "paperCode": "DCCM301",
  "examMonth": "November/December",
  "examYear": 2024,
  "durationMinutes": 150,
  "maxMarks": 60,
  "instructions": ["Answers should be written in English only."],
  "sections": [
    { "id": "A", "instruction": "Answer any FIVE of the following questions. Each question carries 2 marks.", "answer": 5, "marksEach": 2, "subLabels": true,
      "questions": ["Define share.", "What is goodwill?", "…"] },
    { "id": "B", "instruction": "Answer any FOUR of the following questions. Each question carries 5 marks.", "answer": 4, "marksEach": 5,
      "questions": ["Explain …", "…"] },
    { "id": "C", "instruction": "Answer any TWO of the following questions. Each question carries 12 marks.", "answer": 2, "marksEach": 12,
      "questions": ["…"] },
    { "id": "D", "instruction": "Answer any ONE of the following questions. Each question carries 6 marks.", "answer": 1, "marksEach": 6,
      "questions": ["…"] }
  ],
  "prepSubjectId": null,
  "source": { "title": "BCU III Sem B.Com Nov/Dec 2024 question paper", "url": "https://…pdf", "publisher": "College website", "retrievedOn": "2026-09-25" }
}`;

/**
 * Collapsible "Previous Year Papers" block: what is in prep_papers right now
 * (per program / university), a link to the public library, and a JSON box
 * to add or correct one paper without a redeploy. Bulk content still ships
 * through the seed bundle (functions/src/data/prepPapers) and the seed button.
 */
export function PreviousYearPapersSection({ refreshKey }: { refreshKey: number }) {
  const [open, setOpen] = useState(false);
  const [papers, setPapers] = useState<PrepPaperSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [json, setJson] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [filter, setFilter] = useState('');

  const load = async () => {
    setError(null);
    try {
      const res = await fetchPrepPapers();
      setPapers(res.papers);
    } catch (err: unknown) {
      setError(errText(err, 'Could not load papers'));
      setPapers([]);
    }
  };

  useEffect(() => {
    if (open) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, refreshKey]);

  const byProgram = new Map<string, number>();
  const byUniversity = new Map<string, number>();
  for (const p of papers || []) {
    const label = p.legacyProgram ? `${p.programLabel}` : p.programLabel;
    byProgram.set(label, (byProgram.get(label) || 0) + 1);
    if (p.universityName) byUniversity.set(p.universityName, (byUniversity.get(p.universityName) || 0) + 1);
  }
  const q = filter.trim().toLowerCase();
  const visible = (papers || []).filter(
    (p) =>
      !q ||
      p.subjectName.toLowerCase().includes(q) ||
      p.programLabel.toLowerCase().includes(q) ||
      p.universityName.toLowerCase().includes(q) ||
      String(p.examYear).includes(q) ||
      String(p.paperCode || '').toLowerCase().includes(q),
  );

  const handleSave = async () => {
    setSaveMsg(null);
    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(json);
    } catch {
      setSaveMsg({ kind: 'err', text: 'That is not valid JSON.' });
      return;
    }
    setSaving(true);
    try {
      const res = await savePrepPaper(payload);
      const warn = res.warnings.filter((w) => w.level === 'warning').map((w) => w.message).join(' ');
      setSaveMsg({ kind: 'ok', text: `Saved "${res.data.subjectName}" (${res.data.examLabel}).${warn ? ` Note: ${warn}` : ''}` });
      await load();
    } catch (err: unknown) {
      setSaveMsg({ kind: 'err', text: errText(err, 'Save failed') });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
        aria-expanded={open}
      >
        <span className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FileText className="w-4 h-4 text-amber-600" />
          Previous year question papers
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            — {papers ? `${papers.length} in prep_papers` : 'Structured papers and original PYQ PDFs'}
          </span>
        </span>
        <ChevronRight className={'w-4 h-4 text-slate-500 dark:text-slate-400 transition-transform ' + (open ? 'rotate-90' : '')} />
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
          {error ? <p className="text-xs text-rose-600">{error}</p> : null}
          {papers === null ? (
            <p className="text-xs text-slate-500 flex items-center gap-2"><Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading papers…</p>
          ) : papers.length === 0 ? (
            <p className="text-xs text-slate-500">
              Nothing seeded yet. Tick <span className="font-semibold">Previous Year Papers</span> above and press Seed — the bundle ships
              with the transcribed papers and writes them to <code>prep_papers</code>.
            </p>
          ) : (
            <>
              <div className="flex flex-wrap gap-1.5">
                {Array.from(byProgram.entries()).map(([label, n]) => (
                  <span key={label} className="px-2 py-1 rounded-md bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 text-[11px] font-bold">
                    {label} · {n}
                  </span>
                ))}
                {Array.from(byUniversity.entries()).map(([label, n]) => (
                  <span key={label} className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-semibold">
                    {label} · {n}
                  </span>
                ))}
                <a
                  href="/prep/papers"
                  target="_blank"
                  rel="noreferrer"
                  className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 dark:text-teal-300 hover:underline"
                >
                  Open public library <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                <input
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Filter by subject, program, university, year or code"
                  className="flex-1 max-w-md text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5"
                />
                <span className="text-[11px] text-slate-500 dark:text-slate-400">{visible.length} shown</span>
              </div>
              <div className="max-h-72 overflow-y-auto rounded-lg border border-slate-100 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                {visible.map((p) => (
                  <a
                    key={p.id}
                    href={`/prep/papers/${encodeURIComponent(p.id)}?program=${p.program}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-3 px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  >
                    <span className="min-w-0">
                      <span className="font-semibold text-slate-800 dark:text-slate-100">{p.subjectName}</span>
                      <span className="text-slate-500"> — {[p.programLabel, p.semester ? `Sem ${p.semester}` : '', p.universityName, p.examLabel, p.paperCode].filter(Boolean).join(' · ')}</span>
                    </span>
                    <span className="shrink-0 text-slate-500 dark:text-slate-400">
                      {p.contentType === 'source_pdf' ? 'PYQ · Original PDF' : `${p.questionCount} Q · ${p.maxMarks} marks`}{p.status !== 'published' ? ' · DRAFT' : ''}
                    </span>
                  </a>
                ))}
              </div>
            </>
          )}

          <details className="rounded-lg border border-dashed border-slate-200 dark:border-slate-700 p-3">
            <summary className="text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">Add or correct one paper (JSON)</summary>
            <p className="text-[11px] text-slate-500 mt-2">
              Paste a compact paper record. Sections list their rubric, how many to answer, marks each and the questions; totals
              must add up to <code>maxMarks</code>. Saving with an existing <code>id</code> updates that paper.
            </p>
            <div className="flex gap-2 mt-2">
              <button
                type="button"
                onClick={() => setJson(PAPER_SEED_TEMPLATE)}
                className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-600 dark:text-slate-300"
              >
                Load template
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || !json.trim()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-teal-600 text-white text-[11px] font-bold disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                Save paper
              </button>
            </div>
            <textarea
              value={json}
              onChange={(e) => setJson(e.target.value)}
              rows={12}
              spellCheck={false}
              className="mt-2 w-full font-mono text-[11px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-2"
              placeholder="{ … }"
            />
            {saveMsg ? (
              <p className={'text-[11px] mt-1 ' + (saveMsg.kind === 'ok' ? 'text-emerald-600' : 'text-rose-600')}>{saveMsg.text}</p>
            ) : null}
          </details>
        </div>
      )}
    </div>
  );
}

/**
 * Collapsible "who sees company prep" block for the Studio: superadmin picks
 * a college and flips the master / per-company switches. Kept collapsed by
 * default so the authoring workspace stays the focus.
 */
export function CompanyPrepVisibilitySection() {
  const [open, setOpen] = useState(false);
  const [collegeId, setCollegeId] = useState('');
  const { data, isLoading } = useColleges({ limit: 100 }, { enabled: open });
  const colleges = (data?.items || []).slice().sort((a, b) => a.name.localeCompare(b.name));
  const selected = colleges.find((c) => c.id === collegeId);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
        aria-expanded={open}
      >
        <span className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Eye className="w-4 h-4 text-teal-600" />
          Company prep visibility per college
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">— show / hide company guides for a specific college</span>
        </span>
        <ChevronRight className={'w-4 h-4 text-slate-500 dark:text-slate-400 transition-transform ' + (open ? 'rotate-90' : '')} />
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 sm:w-28">College</label>
            <select
              value={collegeId}
              onChange={(e) => setCollegeId(e.target.value)}
              className="flex-1 max-w-md text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
            >
              <option value="">{isLoading ? 'Loading colleges…' : 'Select a college…'}</option>
              {colleges.map((c) => (
                <option key={c.id} value={c.id}>{c.name}{c.code ? ` (${c.code})` : ''}</option>
              ))}
            </select>
          </div>
          {collegeId ? (
            <CompanyPrepVisibilityPanel key={collegeId} collegeId={collegeId} collegeName={selected?.name} embedded />
          ) : (
            <p className="text-xs text-slate-500">
              Defaults: every college sees all published company guides. College admins can also change this themselves under
              <span className="font-semibold"> Settings → General → Company-specific placement prep</span>.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function CourseAssignmentsSection() {
  const [open, setOpen] = useState(false);
  const [collegeId, setCollegeId] = useState('');
  const { data, isLoading } = useColleges({ limit: 100 }, { enabled: open });
  const colleges = (data?.items || []).slice().sort((a, b) => a.name.localeCompare(b.name));
  const selected = colleges.find((c) => c.id === collegeId);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
        aria-expanded={open}
      >
        <span className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Award className="w-4 h-4 text-teal-600" />
          Course assignments per college
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">— assign courses and copy student URLs</span>
        </span>
        <ChevronRight className={'w-4 h-4 text-slate-500 dark:text-slate-400 transition-transform ' + (open ? 'rotate-90' : '')} />
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 sm:w-28">College</label>
            <select
              value={collegeId}
              onChange={(e) => setCollegeId(e.target.value)}
              className="flex-1 max-w-md text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
            >
              <option value="">{isLoading ? 'Loading colleges…' : 'Select a college…'}</option>
              {colleges.map((c) => (
                <option key={c.id} value={c.id}>{c.name}{c.code ? ` (${c.code})` : ''}</option>
              ))}
            </select>
          </div>
          {collegeId ? (
            <CourseAssignmentPanel key={collegeId} collegeId={collegeId} collegeName={selected?.name} embedded />
          ) : (
            <p className="text-xs text-slate-500">
              Course assignments default to hidden for every college. This is a platform control: pick a college above to
              assign course packs on its behalf — colleges see the result, but only the superadmin can change it.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Previous-year papers are assigned per college like course packs
 * (colleges/{id}/config/pyqPapers, superadmin-only writes). Assigned papers
 * show up in that college's Question Bank → Previous Year Papers, where staff
 * turn online-ready ones into assessments.
 */
export function PyqAssignmentsSection() {
  const [open, setOpen] = useState(false);
  const [collegeId, setCollegeId] = useState('');
  const { data, isLoading } = useColleges({ limit: 100 }, { enabled: open });
  const colleges = (data?.items || []).slice().sort((a, b) => a.name.localeCompare(b.name));
  const selected = colleges.find((c) => c.id === collegeId);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
        aria-expanded={open}
      >
        <span className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FileText className="w-4 h-4 text-teal-600" />
          Previous year paper assignments per college
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">— colleges conduct assessments from assigned papers</span>
        </span>
        <ChevronRight className={'w-4 h-4 text-slate-500 dark:text-slate-400 transition-transform ' + (open ? 'rotate-90' : '')} />
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 sm:w-28">College</label>
            <select
              value={collegeId}
              onChange={(e) => setCollegeId(e.target.value)}
              className="flex-1 max-w-md text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
            >
              <option value="">{isLoading ? 'Loading colleges…' : 'Select a college…'}</option>
              {colleges.map((c) => (
                <option key={c.id} value={c.id}>{c.name}{c.code ? ` (${c.code})` : ''}</option>
              ))}
            </select>
          </div>
          {collegeId ? (
            <PyqAssignmentPanel key={collegeId} collegeId={collegeId} collegeName={selected?.name} embedded />
          ) : (
            <p className="text-xs text-slate-500">
              No paper is visible to a college until it is assigned here. Pick a college to assign previous year papers to it —
              its staff then find them under Question Bank → Previous Year Papers.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

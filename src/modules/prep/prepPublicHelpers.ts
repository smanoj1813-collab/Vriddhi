import { PrepFigure } from './PrepFigure';
import { visualExplanation } from '@/shared/utils/prepMedia';
import { programCatalogue, forProgram } from '../../../functions/src/prepPlacement';
import { loadSearchTopics } from './topicSearch';
import { ApiResponseError } from '@/shared/api/apiBase';
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardActionArea,
  Chip,
  CircularProgress,
  Collapse,
  Container,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  Radio,
  RadioGroup,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  Assignment,
  AutoAwesome,
  Calculate,
  ChevronRight,
  Close,
  FormatListNumbered,
  Lightbulb,
  MenuBook,
  Search,
} from '@mui/icons-material';
import {
  fetchPrepSubjects,
  fetchPrepSubject,
  fetchPrepTopics,
  fetchPrepTopic,
  fetchPracticeQuestions,
  fetchLearnerProgress,
  recordLearnerProgress,
  effectivePrepTrack,
  topicSubtopics,
  type PrepSubject,
  type PrepTopic,
  type UniversalQuestion,
  rememberLearnerCollege,
} from '@/shared/services/prepContentService';
import { formatStreamLabel } from '@/shared/utils/prepHelpers';
import { CompanyStrip, CompanyView } from './PrepCompanyViews';
import { FrequentQuestionsView, PapersBlock, PapersLibraryView, PaperView } from './PrepPapersViews';
import {
  AUDIENCE_LABELS,
  DifficultyChip,
  PROGRAM_LABELS,
  PrepMarkdown, resolvePrepImageSrc,
  PrepPageNav,
  ProgramControl,
  SectionHeader,
  ShareLinkButton,
  readStoredProgram,
  rememberProgram,
  renderInline,
  streamColor,
  topicCountLabel,
  yearGroupLabel,
} from './prepPublicShared';
import { useAuth } from '@/modules/auth/context/AuthContext';

export function openSemestersKey(program: string): string {
  return `vriddhi.prep.openSemesters.${program}`;
}

export function readOpenSemesters(program: string): string[] | null {
  try {
    const raw = localStorage.getItem(openSemestersKey(program));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((k): k is string => typeof k === 'string') : null;
  } catch {
    return null;
  }
}

export function writeOpenSemesters(program: string, keys: string[]): void {
  try {
    localStorage.setItem(openSemestersKey(program), JSON.stringify(keys));
  } catch {
    /* private mode / quota — the accordion simply starts at semester 1 */
  }
}

export interface SemesterGroup {
  key: string;
  label: string;
  /** `2nd year` — only when every subject in the group agrees on it. */
  yearLabel: string | null;
  subjects: PrepSubject[];
}

/** Syllabus order, then name, so ties stay stable across refetches. */
export function sortSubjects(list: PrepSubject[]): PrepSubject[] {
  return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name));
}

export function unanimousYearLabel(subjects: PrepSubject[]): string | null {
  const labels = new Set(subjects.map((s) => yearGroupLabel(s.yearGroup)).filter(Boolean));
  return labels.size === 1 ? [...labels][0] : null;
}

/**
 * §5.1 grouping rule: by `semester` when present, else by `yearGroup`, else a
 * catch-all — never a blank hole and never an arbitrary grid position.
 */
export function groupAcademicSubjects(subjects: PrepSubject[]): SemesterGroup[] {
  const bySemester = new Map<number, PrepSubject[]>();
  const byYear = new Map<string, PrepSubject[]>();
  const other: PrepSubject[] = [];

  for (const subject of subjects) {
    if (typeof subject.semester === 'number' && subject.semester > 0) {
      const list = bySemester.get(subject.semester) || [];
      list.push(subject);
      bySemester.set(subject.semester, list);
    } else if (subject.yearGroup) {
      const list = byYear.get(subject.yearGroup) || [];
      list.push(subject);
      byYear.set(subject.yearGroup, list);
    } else {
      other.push(subject);
    }
  }

  const groups: SemesterGroup[] = [];
  for (const semester of [...bySemester.keys()].sort((a, b) => a - b)) {
    const items = sortSubjects(bySemester.get(semester) || []);
    groups.push({
      key: `sem-${semester}`,
      label: `Semester ${semester}`,
      yearLabel: unanimousYearLabel(items),
      subjects: items,
    });
  }
  // Year groups keep syllabus order (1st → 2nd → final) and sort after the
  // numbered semesters, since a program that ships both is rare and the
  // numbered ones are the ones students navigate by.
  const yearOrder = ['1st-year', '2nd-year', 'final-year'];
  const years = [...byYear.keys()].sort((a, b) => {
    const ia = yearOrder.indexOf(a);
    const ib = yearOrder.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
  });
  for (const year of years) {
    groups.push({
      key: `year-${year}`,
      label: yearGroupLabel(year) || year,
      yearLabel: null,
      subjects: sortSubjects(byYear.get(year) || []),
    });
  }
  if (other.length > 0) {
    groups.push({ key: 'other', label: 'Supplementary Learning', yearLabel: null, subjects: sortSubjects(other) });
  }
  return groups;
}

/** `/prep/subject/:id` plus the program the learner came from, so "back" lands
 *  on the same catalog (and the same open semester) rather than a default. */
export function subjectPath(subjectId: string, program?: string | null): string {
  return program ? `/prep/subject/${subjectId}?program=${program}` : `/prep/subject/${subjectId}`;
}

export const APTITUDE_TILES: Record<string, { monogram: string; label: string }> = {
  'apt-quantitative-aptitude': { monogram: 'QA', label: 'Quantitative Aptitude' },
  'apt-logical-reasoning': { monogram: 'LR', label: 'Logical Reasoning' },
  'apt-soft-skills': { monogram: 'SS', label: 'Soft Skills' },
  'apt-interview-prep': { monogram: 'IP', label: 'Interview Prep' },
  'apt-verbal-ability': { monogram: 'VA', label: 'Verbal Ability' },
};

export function aptitudeTile(subject: PrepSubject): { monogram: string; label: string } {
  const known = APTITUDE_TILES[subject.id];
  if (known) return known;
  const words = subject.name.split(/[\s&,/-]+/).filter(Boolean);
  const monogram = words.slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return { monogram: monogram || 'AP', label: subject.name };
}

/**
 * The tinted band that makes placement prep visible without scrolling (§1 #4):
 * compact placement tiles + the company guides, always rendered — a
 * college that hides company prep simply loses the company sub-block.
 */

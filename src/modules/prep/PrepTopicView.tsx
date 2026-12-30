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

function SubtopicBrief({ index, title, briefMd }: { index: number; title: string; briefMd: string }) {
  const [open, setOpen] = useState(false);
  const hasBrief = Boolean(briefMd && briefMd.trim());
  return (
    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 2 }}>
      <Box
        role={hasBrief ? 'button' : undefined}
        tabIndex={hasBrief ? 0 : undefined}
        aria-expanded={hasBrief ? open : undefined}
        onClick={() => hasBrief && setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (!hasBrief) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpen((v) => !v);
          }
        }}
        sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1.5, py: 1, cursor: hasBrief ? 'pointer' : 'default' }}
      >
        <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', minWidth: 20 }}>{index}.</Typography>
        <Typography variant="body2" sx={{ fontWeight: 700, flex: 1 }}>{title}</Typography>
        {hasBrief ? (
          <Typography variant="caption" color="primary" sx={{ fontWeight: 700 }}>{open ? 'Hide brief' : 'Brief'}</Typography>
        ) : null}
      </Box>
      {hasBrief && open ? (
        <Box sx={{ px: 1.5, pb: 1.5, pl: { xs: 1.5, sm: 5.5 } }}>
          <Divider sx={{ mb: 1 }} />
          <PrepMarkdown text={briefMd} />
        </Box>
      ) : null}
    </Box>
  );
}

// ─── View 1: Hub — "study my subjects" and "prepare for placements" ─────────
//
// Rebuilt from a flat catalog grid (one identical card per subject, chips
// before titles, three stacked sections) into a learner's entry point:
//
//   • two jobs side by side above the fold — semester accordion on the left
//     (7/12), tinted placement band on the right (5/12);
//   • on a phone the placement band comes FIRST as a horizontal-scroll strip,
//     then the accordion, so both are reachable in one thumb-scroll;
//   • title first, one line of metadata (`5 topics`), no description in the
//     grid — those live on the subject page;
//   • hierarchy by semester, with the last-opened semester remembered per
//     program so a reload (or a back-navigation from a subject) lands where
//     the learner left off.

/** Per-program memory of which semester groups were expanded. */

export function TopicView({ subjectId, topicId }: { subjectId: string; topicId: string }) {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const urlProgram = String(searchParams.get('program') || '').toLowerCase();
  const [topic, setTopic] = useState<PrepTopic | null>(null);
  // Fetched only to name the breadcrumb (`… › Business Statistics › Topic`);
  // a failure here must never block the topic itself.
  const [sourceSubject, setSubject] = useState<PrepSubject | null>(null);
  const [practice, setPractice] = useState<UniversalQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [attempt, retry] = React.useReducer((n: number) => n + 1, 0);
  const [error, setError] = useState<string | null>(null);
  const [progressError, setProgressError] = useState<string | null>(null);
  const [progressBusy, setProgressBusy] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizSaving, setQuizSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<'explanation' | 'formulas' | 'tricks' | 'howtosolve' | 'practice'>('explanation');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setActiveSection('explanation');
    setQuizAnswers({});
    setQuizSubmitted(false);
    setCompleted(false);
    Promise.all([
      fetchPrepTopic(subjectId, topicId),
      fetchPrepSubject(subjectId).catch(() => null),
      fetchPracticeQuestions({ topicId, count: 6 }).catch(() => []),
    ])
      .then(([top, subj, questions]) => {
        if (cancelled) return;
        if (!top) {
          setError('This topic does not exist or is not published.');
          return;
        }
        setTopic(top);
        setSubject(subj);
        setPractice(questions);
        if (user?.role === 'student') {
          setProgressError(null);
          void fetchLearnerProgress()
            .then((progress) => { if (!cancelled) setCompleted(progress.topicsCompleted?.[topicId]?.completed === true) })
            .catch(() => { if (!cancelled) setProgressError('Your learning progress could not be loaded.') });
          void recordLearnerProgress({ topicId, subjectId, visitedTab: 'explanation' })
            .catch(() => { if (!cancelled) setProgressError('Your learning activity could not be saved.') });
        }
      })
      .catch(err => {
        if (cancelled) return;
        const status = err instanceof ApiResponseError ? err.status : undefined;
        setError(status === 429 ? 'Too many requests. Wait a minute before trying again.'
          : status === 404 ? 'This study material could not be found.'
          : 'Could not load the study material. Check your connection and try again.');
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [subjectId, topicId, attempt, user?.role, user?.uid]);

  if (loading) return <Box sx={{ py: 6, display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>;
  if (error) return <Container maxWidth="lg" sx={{ py: 3 }}><Card><Box sx={{ p: 3, color: 'error.main' }}>{error} <Button onClick={() => retry()}>Try again</Button></Box></Card></Container>;
  if (!topic) return null;

  const backProgram = PROGRAM_LABELS[urlProgram] ? urlProgram : sourceSubject?.programs?.[0] || readStoredProgram() || 'bba';
  const subject = sourceSubject && forProgram(sourceSubject, backProgram);
  const hubPath = `/prep?program=${backProgram}`;
  const subjectHref = `/prep/subject/${subjectId}?program=${backProgram}`;
  const isAptitudeSubject = effectivePrepTrack(subject) === 'aptitude';
  const crumbs = [
    { label: 'Prep', to: '/prep' },
    { label: PROGRAM_LABELS[backProgram] || backProgram, to: hubPath },
    isAptitudeSubject ? { label: 'Placement prep', to: hubPath } : null,
    subject?.semester ? { label: `Semester ${subject.semester}`, to: `${hubPath}&sem=${subject.semester}` } : null,
    { label: subject?.name || 'Subject', to: subjectHref },
    { label: topic.title },
  ];

  const subtopics = topicSubtopics(topic);

  const sections: Array<{ id: typeof activeSection; label: string; icon: React.ReactElement }> = [
    { id: 'explanation', label: 'Explanation', icon: <MenuBook fontSize="small" /> },
    { id: 'formulas', label: 'Formulas', icon: <Calculate fontSize="small" /> },
    { id: 'tricks', label: 'Tricks', icon: <Lightbulb fontSize="small" /> },
    { id: 'howtosolve', label: 'How to Solve', icon: <FormatListNumbered fontSize="small" /> },
    { id: 'practice', label: 'Practice', icon: <Assignment fontSize="small" /> },
  ];

  const visitSection = (section: typeof activeSection) => {
    setActiveSection(section);
    if (user?.role === 'student') {
      void recordLearnerProgress({ topicId, subjectId, visitedTab: section })
        .catch(() => setProgressError('Your learning activity could not be saved.'));
    }
  };

  const submitPracticeQuiz = async () => {
    if (user?.role !== 'student' || quizSubmitted || quizSaving || practice.length === 0) return;
    const score = practice.reduce((total, question) => total + (quizAnswers[question.id] === question.correctIndex ? 1 : 0), 0);
    setQuizSaving(true);
    setProgressError(null);
    try {
      await recordLearnerProgress({ topicId, subjectId, visitedTab: 'practice', quizScore: score, quizTotal: practice.length });
      setQuizSubmitted(true);
    } catch {
      setProgressError('Your quiz result could not be saved. Please try again.');
    } finally {
      setQuizSaving(false);
    }
  };

  const toggleTopicCompleted = async () => {
    if (user?.role !== 'student') return;
    setProgressBusy(true);
    setProgressError(null);
    try {
      await recordLearnerProgress({ topicId, subjectId, visitedTab: activeSection, completed: !completed });
      setCompleted(!completed);
    } catch {
      setProgressError('Your completion status could not be saved. Please try again.');
    } finally {
      setProgressBusy(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack spacing={2}>
        <PrepPageNav
          crumbs={crumbs}
          sharePath={`/prep/subject/${subjectId}/topic/${topicId}?program=${backProgram}`}
          backTo={subjectHref}
        />

        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minWidth: 0 }}>
            <AutoAwesome color="primary" fontSize="small" />
            <Typography variant="h5" sx={{ fontWeight: 800 }}>{topic.title}</Typography>
          </Stack>
          {user?.role === 'student' && (
            <Button size="small" variant={completed ? 'outlined' : 'contained'} disabled={progressBusy} onClick={() => void toggleTopicCompleted()}>
              {progressBusy ? 'Saving…' : completed ? 'Completed ✓' : 'Mark topic complete'}
            </Button>
          )}
        </Stack>
        {progressError && user?.role === 'student' && <Typography role="status" variant="caption" color="error">{progressError}</Typography>}
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }} useFlexGap>
          {topic.moduleName ? <Chip size="small" variant="outlined" label={topic.moduleName} /> : null}
          <DifficultyChip difficulty={topic.difficulty} />
          <Chip size="small" variant="outlined" label={topic.tier === 'free' ? 'Free' : 'Premium'} color={topic.tier === 'free' ? 'success' : 'secondary'} />
          {topic.examFrequency ? <Chip size="small" variant="outlined" label={`Exam frequency: ${topic.examFrequency.replace(/_/g, ' ')}`} /> : null}
          {(topic.audience || []).length > 0 && (topic.audience || []).length < 3 ? (
            <Chip size="small" variant="outlined" label={`Mainly for: ${(topic.audience || []).map((a) => AUDIENCE_LABELS[a] || a).join(', ')}`} />
          ) : null}
        </Stack>

        {subtopics.length > 0 ? (
          <Card variant="outlined">
            <Box sx={{ p: { xs: 2, md: 2.5 } }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 0.5 }}>What this topic covers</Typography>
              <Typography variant="caption" color="text.secondary">
                {subtopics.length} sub-topics — expand any one for a quick brief before reading the full explanation.
              </Typography>
              <Stack spacing={1} sx={{ mt: 1.5 }}>
                {subtopics.map((st, idx) => (
                  <SubtopicBrief key={st.id || idx} index={idx + 1} title={st.title} briefMd={st.briefMd} />
                ))}
              </Stack>
            </Box>
          </Card>
        ) : null}

        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }} useFlexGap>
          {sections.map((s) => (
            <Chip
              key={s.id}
              icon={s.icon}
              label={s.label}
              onClick={() => visitSection(s.id)}
              color={activeSection === s.id ? 'primary' : 'default'}
              variant={activeSection === s.id ? 'filled' : 'outlined'}
            />
          ))}
        </Stack>

        <Card>
          <Box sx={{ p: { xs: 2, md: 3 } }}>
            {activeSection === 'explanation' && <>
              <PrepMarkdown text={visualExplanation(
                topic.explanationMd || 'No explanation published yet.',
                topic.visualLearning,
                topic.status === 'published' && topic.visualLearning?.status === 'approved' && (topic.visualLearning.images?.length || 0) > 0,
              )} />
              {topic.status === 'published' && topic.visualLearning?.status === 'approved' && Array.isArray(topic.visualLearning.images) && topic.visualLearning.images.map(image => {
                const src = resolvePrepImageSrc(image.src);
                return src ? <PrepFigure key={src} src={src} alt={image.alt} caption={image.caption}/> : <p key={image.src}>{image.alt}</p>;
              })}
            </>}
            {activeSection === 'formulas' && (
              (topic.formulas || []).length === 0 ? (
                <Typography color="text.secondary">No formulas published yet.</Typography>
              ) : (
                <Stack spacing={2}>
                  {topic.formulas.map((f) => (
                    <Box key={f.id} sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 2 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>{f.label}</Typography>
                      <Box sx={{ overflowX: 'auto' }}>
                        <PrepMarkdown text={`$$${f.formula}$$`} />
                      </Box>
                      {f.exampleQ ? (
                        <Box sx={{ mt: 1.5 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>Example</Typography>
                          <Typography variant="body2">{renderInline(f.exampleQ, 'eq')}</Typography>
                          <Typography variant="body2" color="text.secondary">{renderInline(f.exampleA || '', 'ea')}</Typography>
                        </Box>
                      ) : null}
                    </Box>
                  ))}
                </Stack>
              )
            )}
            {activeSection === 'tricks' && (
              (topic.tricks || []).length === 0 ? (
                <Typography color="text.secondary">No tricks published yet.</Typography>
              ) : (
                <Stack spacing={2}>
                  {topic.tricks.map((t) => (
                    <Box key={t.id} sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 2 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{t.title}</Typography>
                      <Typography variant="body2" sx={{ my: 0.5 }}>{renderInline(t.trick, 'trick')}</Typography>
                      {t.whenToUse ? (
                        <Typography variant="caption" color="text.secondary">When to use: {t.whenToUse}</Typography>
                      ) : null}
                    </Box>
                  ))}
                </Stack>
              )
            )}
            {activeSection === 'howtosolve' && (
              (topic.howToSolve || []).length === 0 ? (
                <Typography color="text.secondary">No solve guide published yet.</Typography>
              ) : (
                <Stack spacing={2}>
                  {topic.howToSolve.map((s) => (
                    <Box key={s.id} sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 2 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{s.step}</Typography>
                      <Typography variant="body2" sx={{ my: 0.5 }}>{renderInline(s.detail, 'solve')}</Typography>
                      {s.questionType ? (
                        <Typography variant="caption" color="text.secondary">{s.questionType}</Typography>
                      ) : null}
                    </Box>
                  ))}
                </Stack>
              )
            )}
            {activeSection === 'practice' && (
              practice.length === 0 ? (
                <Typography color="text.secondary">No practice questions linked to this topic yet.</Typography>
              ) : (
                <Stack spacing={2}>
                  {practice.map((q, idx) => (
                    <Box key={q.id} sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 2 }}>
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'baseline', mb: 1 }}>
                        <Typography sx={{ fontWeight: 800 }}>{idx + 1}.</Typography>
                        <Typography sx={{ fontWeight: 500, flex: 1 }}>{renderInline(q.questionText, `q${idx}`)}</Typography>
                        <DifficultyChip difficulty={q.difficulty} />
                      </Stack>
                      <RadioGroup
                        value={quizAnswers[q.id] === undefined ? '' : String(quizAnswers[q.id])}
                        onChange={(_, value) => { if (!quizSubmitted) setQuizAnswers((current) => ({ ...current, [q.id]: Number(value) })) }}
                      >
                        {q.options.map((opt, oIdx) => (
                          <FormControlLabel
                            key={oIdx}
                            value={String(oIdx)}
                            disabled={quizSubmitted || user?.role !== 'student'}
                            control={<Radio size="small" />}
                            label={`${String.fromCharCode(65 + oIdx)}. ${opt}`}
                            sx={{
                              mx: 0,
                              px: 1,
                              borderRadius: 1.5,
                              bgcolor: (quizSubmitted || user?.role !== 'student') && oIdx === q.correctIndex ? 'success.main' : 'transparent',
                              color: (quizSubmitted || user?.role !== 'student') && oIdx === q.correctIndex ? 'common.white' : 'text.primary',
                              '& .MuiFormControlLabel-label': { py: 0.7 },
                            }}
                          />
                        ))}
                      </RadioGroup>
                      {(quizSubmitted || user?.role !== 'student') && <Box sx={{ mt: 1, px: 1.5, py: 1, bgcolor: 'rgba(13,148,136,0.06)', borderRadius: 1.5 }}>
                        <Typography variant="body2" color="text.secondary">{q.explanation}</Typography>
                      </Box>}
                    </Box>
                  ))}
                  {user?.role === 'student' && <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      {quizSubmitted
                        ? `Score: ${practice.reduce((total, question) => total + (quizAnswers[question.id] === question.correctIndex ? 1 : 0), 0)} / ${practice.length}`
                        : `${Object.keys(quizAnswers).length} of ${practice.length} answered. Complete all questions to submit your quiz.`}
                    </Typography>
                    {!quizSubmitted && <Button variant="contained" onClick={() => void submitPracticeQuiz()} disabled={quizSaving || Object.keys(quizAnswers).length !== practice.length}>
                      {quizSaving ? 'Saving result…' : 'Submit quiz'}
                    </Button>}
                  </Stack>}
                </Stack>
              )
            )}
          </Box>
        </Card>
      </Stack>
    </Container>
  );
}

// ─── Page shell ─────────────────────────────────────────────────────────────

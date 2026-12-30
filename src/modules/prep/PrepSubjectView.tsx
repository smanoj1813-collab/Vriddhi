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

export function SubjectView({ subjectId }: { subjectId: string }) {
  const [searchParams] = useSearchParams();
  const urlProgram = String(searchParams.get('program') || '').toLowerCase();
  const [sourceSubject, setSubject] = useState<PrepSubject | null>(null);
  const [topics, setTopics] = useState<PrepTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [attempt, retry] = React.useReducer((n: number) => n + 1, 0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([fetchPrepSubject(subjectId), fetchPrepTopics(subjectId)])
      .then(([subj, tops]) => {
        if (cancelled) return;
        if (!subj) {
          setError('This subject does not exist or is not published.');
          return;
        }
        setSubject(subj);
        setTopics(tops);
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
  }, [subjectId, attempt]);

  if (loading) return <Box sx={{ py: 6, display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>;
  if (error) return <Container maxWidth="lg" sx={{ py: 3 }}><Card><Box sx={{ p: 3, color: 'error.main' }}>{error} <Button onClick={() => retry()}>Try again</Button></Box></Card></Container>;
  if (!sourceSubject) return null;

  const isAptitude = effectivePrepTrack(sourceSubject) === 'aptitude';
  // The hub links here with `?program=`, so "back" returns to the catalog the
  // learner was actually browsing; a bare deep link falls back to the
  // subject's own program list.
  const backProgram = PROGRAM_LABELS[urlProgram] ? urlProgram : sourceSubject.programs?.[0] || readStoredProgram() || 'bba';
  const subject = forProgram(sourceSubject, backProgram);
  const hubPath = `/prep?program=${backProgram}`;
  const crumbs = [
    { label: 'Prep', to: '/prep' },
    { label: PROGRAM_LABELS[backProgram] || backProgram, to: hubPath },
    isAptitude ? { label: 'Placement prep', to: hubPath } : null,
    subject.semester ? { label: `Semester ${subject.semester}`, to: `${hubPath}&sem=${subject.semester}` } : null,
    { label: subject.name },
  ];
  // Group topics by module (moduleNumber + moduleName). Academic subjects use
  // one topic per module, which collapses to a single group and renders as
  // before; aptitude subjects have several topics per module.
  const moduleGroups: Array<{ key: string; label: string; topics: PrepTopic[] }> = [];
  for (const t of topics) {
    const key = `${t.moduleNumber ?? t.order}`;
    let g = moduleGroups.find((x) => x.key === key);
    if (!g) {
      g = { key, label: t.moduleName || `Module ${t.moduleNumber ?? t.order}`, topics: [] };
      moduleGroups.push(g);
    }
    g.topics.push(t);
  }

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack spacing={2}>
        <PrepPageNav crumbs={crumbs} sharePath={`/prep/subject/${subject.id}?program=${backProgram}`} backTo={hubPath} />
        <Typography variant="h4" sx={{ fontWeight: 800 }}>{subject.name}</Typography>
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }} useFlexGap>
          <Chip label={formatStreamLabel(subject.stream)} size="small" />
          {subject.semester ? <Chip size="small" variant="outlined" label={`Semester ${subject.semester}`} /> : null}
          {subject.yearGroup ? <Chip size="small" variant="outlined" label={yearGroupLabel(subject.yearGroup)} /> : null}
          {isAptitude ? (
            <Chip size="small" variant="outlined" color="primary" label="All UG & PG programs" />
          ) : (
            (subject.programs || []).map((p) => (
              <Chip key={p} size="small" variant="outlined" color="primary" label={PROGRAM_LABELS[p] || p} />
            ))
          )}
          {!isAptitude && <Chip size="small" variant="outlined" label="Independent study resource" />}
        </Stack>
        {subject.description ? (
          <Typography variant="body1" color="text.secondary">{subject.description}</Typography>
        ) : null}

        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {isAptitude ? 'Modules & topics' : 'Module Topics'}
        </Typography>
        {topics.length === 0 ? (
          <Card><Box sx={{ p: 3, color: 'text.secondary' }}>No published topics yet for this subject.</Box></Card>
        ) : (
          <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' } }}>
            {moduleGroups.map((group) => (
              <Stack spacing={1.5} key={group.key}>
                {moduleGroups.length > 1 ? (
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>{group.label}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {group.topics.length} topic{group.topics.length === 1 ? '' : 's'} · {group.topics.reduce((n, t) => n + topicSubtopics(t).length, 0)} sub-topics
                    </Typography>
                  </Box>
                ) : null}
                <Grid container spacing={2}>
                  {group.topics.map((topic) => {
                    const subs = topicSubtopics(topic);
                    return (
                      <Grid size={{ xs: 12, sm: 6 }} key={topic.id}>
                        <Card variant="outlined" sx={{ height: '100%' }}>
                          <CardActionArea
                            component={Link}
                            to={`/prep/subject/${subject.id}/topic/${topic.id}?program=${backProgram}`}
                            sx={{ height: '100%', p: 2 }}
                          >
                            <Stack spacing={1}>
                              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
                                  {moduleGroups.length > 1
                                    ? `Topic ${topic.order}`
                                    : topic.moduleName ? `Module ${topic.moduleNumber ?? topic.order} — ${topic.moduleName}` : `Module ${topic.order}`}
                                </Typography>
                                <Stack direction="row" spacing={0.5}>
                                  {topic.examFrequency === 'very_high' ? <Chip size="small" color="warning" variant="outlined" label="Very high frequency" /> : null}
                                  <DifficultyChip difficulty={topic.difficulty} />
                                </Stack>
                              </Stack>
                              <Typography variant="h6" sx={{ fontWeight: 700 }}>{topic.title}</Typography>
                              {subs.length > 0 ? (
                                <Typography variant="caption" color="text.secondary" sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                  {subs.length} sub-topics: {subs.map((st) => st.title).join(' · ')}
                                </Typography>
                              ) : null}
                            </Stack>
                          </CardActionArea>
                        </Card>
                      </Grid>
                    );
                  })}
                </Grid>
              </Stack>
            ))}
          </Box>
        )}
      </Stack>
    </Container>
  );
}

// ─── View 3: Topic (the four sections + practice preview) ───────────────────

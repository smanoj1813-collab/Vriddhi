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
import {
  aptitudeTile,
  groupAcademicSubjects,
  readOpenSemesters,
  subjectPath,
  writeOpenSemesters,
  type SemesterGroup,
} from './prepPublicHelpers';

export function HubView() {
  const [searchParams, setSearchParams] = useSearchParams();
  const fromUrl = String(searchParams.get('program') || '').toLowerCase();
  // URL wins; otherwise the last program this device looked at; otherwise BBA.
  const program = PROGRAM_LABELS[fromUrl] ? fromUrl : readStoredProgram() || 'bba';
  // `?sem=3` — a subject/topic breadcrumb points back at the semester it lives
  // in, so "back" reopens that group even if another one was expanded last.
  const semParam = String(searchParams.get('sem') || '').trim();
  const requestedSemester = /^\d{1,2}$/.test(semParam) ? `sem-${Number(semParam)}` : null;

  const [subjects, setSubjects] = useState<PrepSubject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  // Topics fetched per subject when searching, so topic titles are searchable too.
  const [subjectTopics, setSubjectTopics] = useState<Record<string, PrepTopic[]>>({});

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchPrepSubjects({ program })
      .then((data) => !cancelled && setSubjects(programCatalogue(data, program)))
      .catch((err) => !cancelled && setError(err instanceof Error ? err.message : 'Could not load the catalog.'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [program, attempt]);

  const pickProgram = (code: string) => {
    rememberProgram(code);
    const next = new URLSearchParams(searchParams);
    next.set('program', code);
    // A semester hint belongs to the program it was created under.
    next.delete('sem');
    // replace: paging through programs must not bury the browser back button.
    setSearchParams(next, { replace: true });
  };

  // Academic subjects are scoped to the program; aptitude subjects are the
  // shared placement catalogue (QA / LR / Verbal) listed for every program.
  const academicSubjects = useMemo(() => subjects.filter((s) => effectivePrepTrack(s) === 'academic'), [subjects]);
  const aptitudeSubjects = useMemo(() => subjects.filter((s) => effectivePrepTrack(s) === 'aptitude'), [subjects]);

  const searching = Boolean(searchQuery.trim());
  const loadedIds = React.useRef(new Set<string>());
  useEffect(() => {
    if (!searching) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      const ids = academicSubjects.map(s => s.id).filter(id => !loadedIds.current.has(id));
      void loadSearchTopics(ids, fetchPrepTopics, (id, topics) => {
        loadedIds.current.add(id);
        setSubjectTopics(prev => ({ ...prev, [id]: topics }));
      }, () => cancelled);
    }, 300);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [searching, academicSubjects]);

  /** Subjects matching the search query (empty = all academic subjects).
   *  Matches subject name, stream, year group, or any topic title within the subject. */
  const searchMatchedSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return academicSubjects;
    return academicSubjects.filter((s) => {
      if (s.name.toLowerCase().includes(q)) return true;
      if ((s.stream || '').toLowerCase().includes(q)) return true;
      if ((s.yearGroup || '').toLowerCase().includes(q)) return true;
      const tops = subjectTopics[s.id] || [];
      return tops.some((t) => t.title.toLowerCase().includes(q));
    });
  }, [academicSubjects, searchQuery, subjectTopics]);

  const groups = useMemo(() => groupAcademicSubjects(searchMatchedSubjects), [searchMatchedSubjects]);
  const topicTotal = academicSubjects.reduce((n, s) => n + (s.topicCount || 0), 0);

  // Expanded semester groups. `null` = not resolved yet for this program, so
  // the first group renders open instead of flashing a collapsed accordion.
  const [openKeys, setOpenKeys] = useState<string[] | null>(null);
  useEffect(() => {
    setOpenKeys(null);
  }, [program, requestedSemester]);
  useEffect(() => {
    if (openKeys !== null || loading || groups.length === 0) return;
    if (requestedSemester && groups.some((g) => g.key === requestedSemester)) {
      setOpenKeys([requestedSemester]);
      return;
    }
    const stored = (readOpenSemesters(program) || []).filter((k) => groups.some((g) => g.key === k));
    setOpenKeys(stored.length > 0 ? stored : [groups[0].key]);
  }, [openKeys, loading, groups, program, requestedSemester]);

  const open = openKeys ?? (groups.length > 0 ? [groups[0].key] : []);
  const toggleGroup = (key: string) => {
    const next = open.includes(key) ? open.filter((k) => k !== key) : [...open, key];
    setOpenKeys(next);
    writeOpenSemesters(program, next);
  };

  const nothingPublished = !loading && !error && subjects.length === 0;

  return (
    <>
      <ProgramControl
        active={program}
        onPick={pickProgram}
        action={<ShareLinkButton path={`/prep?program=${program}`} compact />}
      />
      <Container maxWidth="lg" sx={{ py: { xs: 2, md: 3 } }}>
        {error ? (
          <Card variant="outlined">
            <Stack spacing={1.5} sx={{ p: 3, alignItems: 'flex-start' }}>
              <Typography sx={{ fontWeight: 700 }}>Could not load the {PROGRAM_LABELS[program]} catalog</Typography>
              <Typography variant="body2" color="error.main">{error}</Typography>
              <Button size="small" variant="outlined" onClick={() => setAttempt((a) => a + 1)}>Try again</Button>
            </Stack>
          </Card>
        ) : nothingPublished ? (
          <Card variant="outlined">
            <Box sx={{ p: { xs: 3, md: 4 }, textAlign: 'center' }}>
              <Typography variant="h6" sx={{ fontWeight: 800 }} gutterBottom>
                No published {PROGRAM_LABELS[program]} packs yet
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 620, mx: 'auto' }}>
                Study packs for this program are still being written. Try another program above — the placement
                placement packs are shared by every UG and PG program.
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>
                A superadmin can seed this catalog from Superadmin → Prep Content Studio.
              </Typography>
            </Box>
          </Card>
        ) : (
          <Grid container spacing={{ xs: 2, md: 3 }} sx={{ alignItems: 'flex-start' }}>
            {/* Study column first in the DOM (it is the page's main job, so a
                screen reader meets it first); the placement band is pulled
                above it visually on a phone with CSS order (§3.2). */}
            <Grid size={{ xs: 12, md: 7 }} sx={{ order: { xs: 2, md: 1 }, minWidth: 0 }}>
              <Stack spacing={1.5}>
                <SectionHeader
                  kicker="Study"
                  title="Study your subjects"
                  meta={
                    loading
                      ? `Loading ${PROGRAM_LABELS[program]} packs…`
                      : `${PROGRAM_LABELS[program]} · ${searchQuery.trim() ? searchMatchedSubjects.length : academicSubjects.length} subject${searchQuery.trim() ? searchMatchedSubjects.length : academicSubjects.length === 1 ? '' : 's'} · ${topicTotal} topics`
                  }
                />
                {/* Topic/subject search */}
                <Box sx={{ width: '100%', maxWidth: 420 }}>
                  <TextField
                    size="small"
                    variant="outlined"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search subjects…"
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <Search sx={{ color: 'text.secondary' }} />
                          </InputAdornment>
                        ),
                        endAdornment:
                          searchQuery.trim() ? (
                            <InputAdornment position="end">
                              <IconButton
                                size="small"
                                onClick={() => setSearchQuery('')}
                                sx={{ ml: -1 }}
                              >
                                <Close sx={{ color: 'text.secondary' }} />
                              </IconButton>
                            </InputAdornment>
                          ) : null,
                      },
                    }}
                    sx={{ mb: 1.5 }}
                  />
                  {searchQuery.trim() && searchMatchedSubjects.length === 0 && !loading && !error ? (
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                      No subjects match "{searchQuery}".
                    </Typography>
                  ) : null}
                </Box>
                {loading ? (
                  <Stack spacing={1}>
                    {[0, 1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="rounded" height={48} sx={{ borderRadius: 2.5 }} />
                    ))}
                  </Stack>
                ) : searchQuery.trim() ? (
                  <Stack spacing={1}>
                    {searchMatchedSubjects.length === 0 ? (
                      <EmptyBlock
                        title={`No ${PROGRAM_LABELS[program]} subjects match “${searchQuery}”`}
                        body="Try a different keyword or browse by semester above."
                      />
                    ) : (
                      searchMatchedSubjects.map((s) => (
                        <Card key={s.id} variant="outlined" sx={{ overflow: 'hidden' }}>
                          <CardActionArea
                            component={Link}
                            to={`/prep/subject/${s.id}?program=${program}`}
                            sx={{ p: 2, height: '100%', display: 'block' }}
                          >
                            <Stack spacing={1}>
                              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700, flex: 1 }}>
                                  {s.semester ? `Semester ${s.semester}` : yearGroupLabel(s.yearGroup) || 'Supplementary Learning'}
                                </Typography>
                                <Chip size="small" variant="outlined" label={formatStreamLabel(s.stream)} />
                              </Stack>
                              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                                {s.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" sx={{ mb: 1 }}>
                                {(s.topicCount || 0)} topic{(s.topicCount || 0) === 1 ? '' : 's'} ·
                                {(s.programs || []).map((p) => PROGRAM_LABELS[p] || p).join(', ')}
                              </Typography>
                            </Stack>
                          </CardActionArea>
                        </Card>
                      ))
                    )}
                  </Stack>
                ) : groups.length === 0 ? (
                  <EmptyBlock
                    title={`No ${PROGRAM_LABELS[program]} subjects published yet`}
                    body="The semester packs for this program are still being written. The placement packs and company guides are available right now."
                  />
                ) : (
                  <Stack spacing={1}>
                    {groups.map((group) => (
                      <SemesterSection
                        key={group.key}
                        group={group}
                        program={program}
                        open={open.includes(group.key)}
                        onToggle={() => toggleGroup(group.key)}
                      />
                    ))}
                  </Stack>
                )}
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }} sx={{ order: { xs: 1, md: 2 }, minWidth: 0 }}>
              <Stack spacing={{ xs: 2, md: 3 }}>
                <PlacementBlock program={program} subjects={aptitudeSubjects} loading={loading} />
                <PapersBlock program={program} />
              </Stack>
            </Grid>
          </Grid>
        )}
      </Container>
    </>
  );
}

/** Dashed placeholder so a block never renders as an empty hole (§3.2). */
function EmptyBlock({ title, body }: { title: string; body: string }) {
  return (
    <Box
      sx={{
        border: '1px dashed',
        borderColor: 'divider',
        borderRadius: 2.5,
        px: 2,
        py: 3,
        textAlign: 'center',
        bgcolor: 'background.paper',
      }}
    >
      <Typography sx={{ fontWeight: 700, fontSize: 15 }}>{title}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, maxWidth: 460, mx: 'auto' }}>
        {body}
      </Typography>
    </Box>
  );
}

/** One collapsible semester: `Semester 3 · 2nd year · 3 subjects`. */
function SemesterSection({
  group,
  program,
  open,
  onToggle,
}: {
  group: SemesterGroup;
  program: string;
  open: boolean;
  onToggle: () => void;
}) {
  const buttonId = `prep-sem-${group.key}-toggle`;
  const panelId = `prep-sem-${group.key}-panel`;
  const meta = [group.yearLabel, `${group.subjects.length} subject${group.subjects.length === 1 ? '' : 's'}`]
    .filter(Boolean)
    .join(' · ');

  return (
    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 2.5, bgcolor: 'background.paper', overflow: 'hidden' }}>
      <Box
        component="button"
        type="button"
        id={buttonId}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        sx={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 0.75,
          px: 1.25,
          py: 1,
          font: 'inherit',
          textAlign: 'left',
          color: 'text.primary',
          border: 0,
          cursor: 'pointer',
          bgcolor: open ? 'action.hover' : 'transparent',
          '&:hover': { bgcolor: 'action.hover' },
          '&:focus-visible': { outline: '2px solid', outlineColor: 'secondary.main', outlineOffset: -2 },
        }}
      >
        <ChevronRight
          aria-hidden
          sx={{
            fontSize: 20,
            flexShrink: 0,
            color: 'text.secondary',
            transition: 'transform .18s ease',
            transform: open ? 'rotate(90deg)' : 'none',
          }}
        />
        <Typography
          sx={{
            flex: 1,
            minWidth: 0,
            fontWeight: 800,
            fontSize: 15,
            lineHeight: 1.35,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {group.label}
          <Box component="span" sx={{ fontWeight: 600, fontSize: 13, color: 'text.secondary' }}>
            {' · '}
            {meta}
          </Box>
        </Typography>
      </Box>
      <Collapse in={open}>
        <Box id={panelId} role="region" aria-labelledby={buttonId} sx={{ px: 1.25, pb: 1.25 }}>
          <Stack spacing={0.75}>
            {group.subjects.map((subject) => (
              <SubjectRow key={subject.id} subject={subject} program={program} />
            ))}
          </Stack>
        </Box>
      </Collapse>
    </Box>
  );
}

/**
 * One subject: a 3px rule in the stream colour, the title, and a single line
 * of metadata. No chips before the title, no truncated description (§1 #2, #6).
 */
function SubjectRow({ subject, program }: { subject: PrepSubject; program: string }) {
  const color = streamColor(subject.stream);
  return (
    <CardActionArea
      component={Link}
      to={subjectPath(subject.id, program)}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 1.25,
        py: 0.875,
        borderRadius: 2,
        bgcolor: 'background.default',
        border: '1px solid',
        borderColor: 'divider',
        borderLeft: `3px solid ${color}`,
        '&:hover': { borderColor: 'primary.light', borderLeftColor: color, bgcolor: 'action.hover' },
        '&:focus-visible': { outline: '2px solid', outlineColor: 'secondary.main', outlineOffset: 1 },
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: 14.5,
            lineHeight: 1.3,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {subject.name}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {topicCountLabel(subject.topicCount)}
        </Typography>
      </Box>
      <ChevronRight aria-hidden sx={{ fontSize: 18, color: 'text.disabled', flexShrink: 0 }} />
    </CardActionArea>
  );
}

// ─── Placement block (aptitude tiles + company guides) ──────────────────────

/**
 * Short, tile-sized names for the shared placement packs. The catalog
 * names are correct on the subject page but too long for a 130px tile, so the
 * hub uses these; anything added later falls back to its own name.
 */

function PlacementBlock({ program, subjects, loading }: { program: string; subjects: PrepSubject[]; loading: boolean }) {
  return (
    <Box
      sx={{
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        p: { xs: 1.5, md: 2 },
        backgroundImage: (theme) =>
          theme.palette.mode === 'dark'
            ? 'linear-gradient(155deg, rgba(99,102,241,0.20) 0%, rgba(13,148,136,0.12) 55%, rgba(19,27,46,0) 100%)'
            : 'linear-gradient(155deg, rgba(99,102,241,0.10) 0%, rgba(13,148,136,0.07) 55%, rgba(255,255,255,0) 100%)',
      }}
    >
      <SectionHeader
        kicker="Placement"
        title="Prepare for placements"
        meta="Practise aptitude, workplace communication and interviews, or explore company guides."
      />

      <Box sx={{ mt: 1.5 }}>
        {loading ? (
          <Box sx={{ display: 'flex', gap: 1 }}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} variant="rounded" height={86} sx={{ flex: 1, borderRadius: 2 }} />
            ))}
          </Box>
        ) : subjects.length === 0 ? (
          <EmptyBlock
            title="Placement packs not published yet"
            body="Aptitude, soft skills and interview prep are shared across all programs."
          />
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(132px, 100%), 1fr))',
              gap: 1,
            }}
          >
            {subjects.map((subject) => (
              <Box key={subject.id} sx={{ minWidth: 0 }}>
                <AptitudeTile subject={subject} program={program} />
              </Box>
            ))}
          </Box>
        )}
      </Box>

      <Box sx={{ mt: 2 }}>
        <CompanyStrip program={program} />
      </Box>
    </Box>
  );
}

function AptitudeTile({ subject, program }: { subject: PrepSubject; program: string }) {
  const { monogram, label } = aptitudeTile(subject);
  const color = streamColor(subject.stream);
  return (
    <CardActionArea
      component={Link}
      to={subjectPath(subject.id, program)}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 0.75,
        p: 1.25,
        borderRadius: 2,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        '&:hover': { borderColor: 'primary.light', bgcolor: 'action.hover' },
        '&:focus-visible': { outline: '2px solid', outlineColor: 'secondary.main', outlineOffset: 1 },
      }}
    >
      <Box
        aria-hidden
        sx={{
          width: 30,
          height: 30,
          borderRadius: 1.5,
          display: 'grid',
          placeItems: 'center',
          // Tinted swatch, near-black letters: the colour stays decorative so
          // the monogram keeps ≥ 4.5:1 contrast in both themes.
          bgcolor: `${color}24`,
          color: 'text.primary',
          fontSize: 12,
          fontWeight: 800,
          letterSpacing: '.02em',
        }}
      >
        {monogram}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            fontWeight: 800,
            fontSize: 13.5,
            lineHeight: 1.25,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {label}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {topicCountLabel(subject.topicCount)}
        </Typography>
      </Box>
    </CardActionArea>
  );
}

// ─── View 2: Subject (topic list) ───────────────────────────────────────────

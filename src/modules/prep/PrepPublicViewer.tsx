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
import { HubView } from './PrepHubView';
import { SubjectView } from './PrepSubjectView';
import { TopicView } from './PrepTopicView';

// ─── Header (shared by all three views) ─────────────────────────────────────

function PrepHeader() {
  return (
    <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
      <Container maxWidth="lg" sx={{ py: 1.75, display: 'flex', alignItems: 'center', gap: 1 }}>
        <MenuBook color="primary" />
        <Typography
          component={Link}
          to="/prep"
          variant="h6"
          sx={{ fontWeight: 800, color: 'text.primary', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
        >
          Vriddhi <Box component="span" sx={{ color: 'primary.main' }}>Prep</Box>
        </Typography>
        {/* Student-facing: what the page is for. (The old line led with NEP
            2020 / CBCS, which is internal vocabulary — §1 problem 8.) */}
        <Typography variant="body2" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' }, ml: 1 }}>
          Free study packs &amp; placement prep for UG / PG students
        </Typography>
        <Box sx={{ ml: 'auto', display: 'flex', gap: 1 }}>
          <Button size="small" component={Link} to="/">Open Vriddhi</Button>
          <Button size="small" component={Link} to="/login">Sign in</Button>
        </Box>
      </Container>
    </Box>
  );
}

/** One sub-topic row: title always visible, brief expands on tap. */

export default function PrepPublicViewer({
  view,
}: {
  view: 'hub' | 'subject' | 'topic' | 'company' | 'papers' | 'paper' | 'repeats'
}) {
  const params = useParams<{ subjectId: string; topicId: string; companyCode: string; paperId: string }>();
  // The prep pages are public, but a signed-in learner's college decides
  // which company guides they may see. Remember it so anonymous follow-up
  // visits (and the strip on this page) are filtered the same way.
  const { user } = useAuth();
  useEffect(() => {
    rememberLearnerCollege(user?.collegeId);
  }, [user?.collegeId]);
  const body = useMemo(() => {
    if (view === 'hub') return <HubView />;
    if (view === 'subject') return <SubjectView subjectId={params.subjectId || ''} />;
    if (view === 'company') return <CompanyView code={params.companyCode || ''} />;
    if (view === 'papers') return <PapersLibraryView />;
    if (view === 'repeats') return <FrequentQuestionsView />;
    if (view === 'paper') return <PaperView paperId={params.paperId || ''} />;
    return <TopicView subjectId={params.subjectId || ''} topicId={params.topicId || ''} />;
  }, [view, params.subjectId, params.topicId, params.companyCode, params.paperId]);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <PrepHeader />
      {body}
      <Box component="footer" sx={{ py: 4, textAlign: 'center' }}>
        <Typography variant="caption" color="text.secondary">
          Vriddhi Prep — Supplementary resources for undergraduate and postgraduate students.
          Semester groupings are study guides, not official syllabi. Check your university’s curriculum.
        </Typography>
      </Box>
    </Box>
  );
}

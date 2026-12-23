import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Collapse,
  LinearProgress,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { ExpandLess, ExpandMore, Refresh } from '@mui/icons-material'
import { useAuth } from '@/modules/auth/context/AuthContext'
import { getPrepProgressAnalytics, type PrepProgressReport, type PrepStudentProgressRow } from '../api/prepProgressApi'

function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <Card variant="outlined" sx={{ flex: '1 1 180px' }}>
      <CardContent sx={{ py: 2 }}>
        <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</Typography>
        <Typography variant="h5" sx={{ mt: 0.5, fontWeight: 700 }}>{value}</Typography>
        {hint && <Typography variant="caption" color="text.secondary">{hint}</Typography>}
      </CardContent>
    </Card>
  )
}

function formatDate(value: string | null): string {
  if (!value) return 'No activity yet'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString()
}

function StudentDetails({ student }: { student: PrepStudentProgressRow }) {
  if (!student.subjects.length) {
    return <Typography variant="body2" color="text.secondary">No attributed Prep subject activity recorded yet.</Typography>
  }
  return (
    <Stack spacing={1.5}>
      {student.subjects.map((subject) => (
        <Box key={subject.subjectId} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(160px, 1.1fr) minmax(180px, 2fr) auto' }, gap: 1.5, alignItems: 'center' }}>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>{subject.subjectName}</Typography>
            <Typography variant="caption" color="text.secondary">{subject.program || 'Prep subject'}</Typography>
          </Box>
          <Box>
            {subject.completionPct === null ? (
              <Typography variant="caption" color="text.secondary">{subject.completedTopics} completed · {subject.visitedTopics} visited</Typography>
            ) : <>
              <Stack direction="row" sx={{ mb: 0.4, justifyContent: 'space-between' }}>
                <Typography variant="caption" color="text.secondary">{subject.completedTopics}/{subject.totalTopics} topics complete</Typography>
                <Typography variant="caption" sx={{ fontWeight: 700 }}>{subject.completionPct}%</Typography>
              </Stack>
              <LinearProgress variant="determinate" value={subject.completionPct} sx={{ height: 7, borderRadius: 8 }} />
            </>}
          </Box>
          <Typography variant="caption" color="text.secondary">
            {subject.averageQuizPct === null ? 'No quiz score' : `Quiz avg ${subject.averageQuizPct}%`} · {formatDate(subject.lastActivity)}
          </Typography>
        </Box>
      ))}
    </Stack>
  )
}

export default function PrepProgress() {
  const { user } = useAuth()
  const [report, setReport] = useState<PrepProgressReport | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [subjectId, setSubjectId] = useState('all')
  const [expanded, setExpanded] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setReport(await getPrepProgressAnalytics())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Prep progress could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  const subjects = useMemo(() => report?.subjects || [], [report])
  const rows = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('en-US')
    return (report?.students || []).filter((student) => {
      const subjectMatches = subjectId === 'all' || student.subjects.some((subject) => subject.subjectId === subjectId)
      const textMatches = !term || [student.name, student.regNo, student.program, student.department, student.batch, student.division]
        .some((value) => String(value || '').toLocaleLowerCase('en-US').includes(term))
      return subjectMatches && textMatches
    })
  }, [report, query, subjectId])

  const role = String(user?.role || '')
  const canView = ['faculty', 'hod', 'admin', 'principal'].includes(role)
  const scopeLabel = report?.scope === 'college'
    ? 'College-wide view'
    : report?.scope === 'department'
      ? `Department view${report.department ? ` · ${report.department}` : ''}`
      : 'Assigned course cohorts'

  if (!canView) {
    return <Box sx={{ p: { xs: 2, md: 4 } }}><Alert severity="warning">Faculty, HOD, and Principal access is required to view institutional Prep progress.</Alert></Box>
  }

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1500, mx: 'auto' }}>
      <Stack spacing={2.5}>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' }, gap: 2 }}>
          <Box>
            <Typography variant="overline" color="primary.main" sx={{ fontWeight: 800, letterSpacing: 1.2 }}>PREP LEARNING</Typography>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>Student course progress</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {scopeLabel} · Only students linked to this college are included.
            </Typography>
          </Box>
          <Button variant="outlined" startIcon={loading ? <CircularProgress size={16} /> : <Refresh />} onClick={() => void load()} disabled={loading}>Refresh</Button>
        </Stack>

        {error && <Alert severity="error">{error}</Alert>}
        {report?.rosterTruncated && <Alert severity="warning">Showing the first 1,000 linked students in this scope. Narrow the roster or increase paging before using this report for a full-college audit.</Alert>}
        {report && <>
          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1.5 }}>
            <Stat label="Linked students" value={report.rosterSize} />
            <Stat label="Started Prep" value={report.activeStudents} hint={`${report.notStartedStudents} not started`} />
            <Stat label="Topics completed" value={report.topicsCompleted} hint={`${report.topicsVisited} topic visits recorded`} />
            <Stat label="Average progress" value={report.averageStartedSubjectCompletionPct === null ? '—' : `${report.averageStartedSubjectCompletionPct}%`} hint="In subjects with activity" />
          </Stack>

          <Card variant="outlined">
            <CardContent>
              <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1.5 }}>
                <TextField size="small" label="Search students" value={query} onChange={(event) => setQuery(event.target.value)} sx={{ flex: 1 }} />
                <TextField select size="small" label="Prep subject" value={subjectId} onChange={(event) => setSubjectId(event.target.value)} sx={{ minWidth: { sm: 260 } }}>
                  <MenuItem value="all">All subjects</MenuItem>
                  {subjects.map((subject) => <MenuItem key={subject.subjectId} value={subject.subjectId}>{subject.subjectName}</MenuItem>)}
                </TextField>
              </Stack>
            </CardContent>
          </Card>

          <TableContainer component={Card} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell />
                  <TableCell>Student</TableCell>
                  <TableCell>Programme / cohort</TableCell>
                  <TableCell align="right">Topics</TableCell>
                  <TableCell>Last activity</TableCell>
                  <TableCell>Progress</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((student) => {
                  const selectedSubject = subjectId === 'all' ? null : student.subjects.find((item) => item.subjectId === subjectId) || null
                  const isExpanded = expanded === student.id
                  return <React.Fragment key={student.id}>
                    <TableRow hover>
                      <TableCell padding="checkbox"><Button size="small" aria-label={`${isExpanded ? 'Hide' : 'Show'} ${student.name} subject details`} onClick={() => setExpanded(isExpanded ? null : student.id)}>{isExpanded ? <ExpandLess /> : <ExpandMore />}</Button></TableCell>
                      <TableCell><Typography variant="body2" sx={{ fontWeight: 700 }}>{student.name}</Typography><Typography variant="caption" color="text.secondary">{student.regNo || '—'}</Typography></TableCell>
                      <TableCell>{[student.program, student.batch && `Batch ${student.batch}`, student.semester && `Sem ${student.semester}`, student.division].filter(Boolean).join(' · ') || student.department || '—'}</TableCell>
                      <TableCell align="right">{selectedSubject ? `${selectedSubject.completedTopics}/${selectedSubject.totalTopics || selectedSubject.visitedTopics}` : `${student.topicsCompleted}/${student.topicsVisited}`}</TableCell>
                      <TableCell>{formatDate(student.lastActivity)}</TableCell>
                      <TableCell>
                        {selectedSubject?.completionPct !== null && selectedSubject ? <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}><LinearProgress variant="determinate" value={selectedSubject.completionPct || 0} sx={{ width: 90, height: 7, borderRadius: 8 }} /><Typography variant="caption">{selectedSubject.completionPct}%</Typography></Stack> : student.topicsVisited ? <Chip size="small" label={`${student.subjects.length} subject${student.subjects.length === 1 ? '' : 's'} active`} /> : <Chip size="small" variant="outlined" label="Not started" />}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell colSpan={6} sx={{ py: 0, borderBottom: isExpanded ? undefined : 0 }}>
                        <Collapse in={isExpanded} timeout="auto" unmountOnExit><Box sx={{ py: 2, pl: { xs: 1, md: 7 } }}><StudentDetails student={student} /></Box></Collapse>
                      </TableCell>
                    </TableRow>
                  </React.Fragment>
                })}
                {!rows.length && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4 }}><Typography color="text.secondary">No linked students match these filters.</Typography></TableCell></TableRow>}
              </TableBody>
            </Table>
          </TableContainer>
          <Typography variant="caption" color="text.secondary">
            {rows.length} of {report.rosterSize} linked learners · Report generated {formatDate(report.generatedAt)}. Progress is recorded when a student opens a topic, visits a section, or marks a topic complete.
          </Typography>
        </>}
      </Stack>
    </Box>
  )
}

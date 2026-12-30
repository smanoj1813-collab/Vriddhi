// src/modules/student/hooks/useStudentSchedule.ts
// Real weekly schedule for a student, read from `weeklySchedules`
// (same collection faculty/admin write recurring classes to).
import { useEffect, useMemo, useState } from 'react';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db } from '@/Firebase/data';
import type { ClassSchedule, WeeklySchedule } from '../../../types/schedule';
import { scheduleMatchesStudentDocument } from '../utils/studentScheduleMatching';

export interface StudentScheduleProfile {
  collegeId: string;
  branch: string;
  batch: string;
  semester: number;
  division: string;
  section: string;
}

function initials(name?: string): string {
  if (!name) return '';
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
}

/** Stored weeklySchedules row view (fields the timetable mapper reads). */
interface WeeklyScheduleRow {
  id: string;
  startTime?: string;
  endTime?: string;
  timeSlot?: { startTime?: string; endTime?: string };
  subject?: string;
  subjectCode?: string;
  facultyId?: string;
  facultyName?: string;
  faculty?: string;
  facultyInitials?: string;
  dayOfWeek?: string;
  day?: string;
  room?: string;
  type?: string;
  status?: string;
  className?: string;
  branch?: string;
  batch?: string;
  semester?: number;
  division?: string;
  section?: string;
  [key: string]: unknown;
}

export function useStudentSchedule(profile: StudentScheduleProfile | null) {
  const [rows, setRows] = useState<WeeklyScheduleRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile || !profile.collegeId || !profile.branch || !profile.batch) {
      setRows([]);
      setError(null);
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    (async () => {
      try {
        // Tenant scope is mandatory. Apply branch, batch, semester and merged
        // division/section matching through the shared canonical matcher below.
        const q = query(
          collection(db, 'weeklySchedules'),
          where('collegeId', '==', profile.collegeId),
          limit(1000)
        );
        const snap = await getDocs(q);
        if (cancelled) return;

        const student = {
          collegeId: profile.collegeId,
          branch: profile.branch,
          batch: profile.batch,
          semester: profile.semester,
          division: profile.division,
          section: profile.section,
        };
        const matched = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((row) => scheduleMatchesStudentDocument(row, student, profile));

        setRows(matched);
      } catch (err) {
        console.error('[useStudentSchedule] load failed:', err);
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load schedule');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [
    profile?.collegeId,
    profile?.branch,
    profile?.batch,
    profile?.semester,
    profile?.division,
    profile?.section,
  ]);

  const schedule = useMemo<ClassSchedule[]>(() => {
    return rows.map((row) => {
      const startTime = row.startTime || row.timeSlot?.startTime || '';
      const endTime = row.endTime || row.timeSlot?.endTime || '';
      return {
        id: row.id,
        subject: row.subject || '',
        subjectCode: row.subjectCode || '',
        facultyId: row.facultyId || '',
        faculty: row.facultyName || row.faculty || '',
        facultyName: row.facultyName || row.faculty || '',
        facultyInitials: row.facultyInitials || initials(row.facultyName || row.faculty),
        day: (row.dayOfWeek || row.day || 'Monday'),
        startTime,
        endTime,
        room: row.room || '',
        type: row.type || 'lecture',
        status: row.status || 'scheduled',
        className: row.className || row.subject || '',
        branch: row.branch || '',
        batch: row.batch || '',
        semester: Number(row.semester) || 0,
        division: row.division || '',
        section: row.section || '',
        timeSlot: row.timeSlot || { startTime, endTime },
      } as ClassSchedule;
    });
  }, [rows]);

  const weeklySchedule = useMemo<WeeklySchedule>(() => {
    const map: WeeklySchedule = {};
    schedule.forEach((cls) => {
      if (!cls.day) return;
      // Normalize capitalization (Monday vs monday)
      const day = cls.day.charAt(0).toUpperCase() + cls.day.slice(1).toLowerCase();
      if (!map[day]) map[day] = [];
      map[day].push(cls);
    });
    // Sort each day by startTime
    Object.values(map).forEach((list) =>
      list.sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''))
    );
    return map;
  }, [schedule]);

  const todayClasses = useMemo(() => {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    return weeklySchedule[today] || [];
  }, [weeklySchedule]);

  return { schedule, weeklySchedule, todayClasses, isLoading, error };
}

export default useStudentSchedule;

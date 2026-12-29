// src/modules/superadmin/api/stats.ts
// Split from superAdminApi.ts (barrel) — see superAdminApi.ts for the index.
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  getCountFromServer,
} from "firebase/firestore";
import { db } from '@/Firebase/data';
import {
  SuperAdminApiError,
  DashboardStats,
  RecentActivity,
  TopCollege,
  CollegeMetric,
  ComparisonResult,
  BenchmarkData,
} from "../types/superAdmin";
import { docToCollege } from './mappers';
import { getCollegeById } from './colleges';
// ═══════════════════════════════════════════════════════════════════════
// DASHBOARD API — REAL FIREBASE
// ═══════════════════════════════════════════════════════════════════════

// Item 2.4: the dashboard reads ONE document (`platform/stats`, refreshed every
// 15 minutes by the scheduled `refreshPlatformStats`) instead of four whole
// collections. If that document is missing or older than an hour — first deploy,
// paused scheduler — the client counts for itself with aggregation queries
// (`count()` is one read, not one per 1,000 documents). The return shape is
// unchanged apart from `updatedAt`/`source`, so every caller keeps working.
export const PLATFORM_STATS_MAX_AGE_MS = 60 * 60 * 1000;

export async function getDashboardStats(): Promise<{
  stats: DashboardStats;
  recentActivity: RecentActivity[];
  topColleges: TopCollege[];
  updatedAt?: string;
  source?: "snapshot" | "live";
  /** Item 4.1: AI content-cache hit/miss counters, from the same snapshot doc. */
  aiCache?: { hits: number; misses: number; tokensServedFromCache: number } | null;
}> {
  try {
    const snapshot = await readPlatformStats();
    if (snapshot) {
      return {
        stats: {
          totalColleges: snapshot.totalColleges,
          totalStudents: snapshot.totalStudents,
          totalFaculty: snapshot.totalFaculty,
          totalAdmins: snapshot.totalAdmins,
          activeColleges: snapshot.activeColleges,
          suspendedColleges: snapshot.suspendedColleges,
          newCollegesThisMonth: 0,
          revenueThisMonth: 0,
        },
        recentActivity: [],
        topColleges: (snapshot.topColleges || []).map((college) => ({
          id: college.id,
          name: college.name,
          code: college.code,
          studentCount: college.studentCount,
          facultyCount: college.facultyCount,
          students: college.studentCount,
          faculty: college.facultyCount,
          avgAttendance: 0,
          passRate: 0,
          score: 0,
          status: college.status,
        })),
        updatedAt: snapshot.updatedAt,
        source: "snapshot",
        aiCache: snapshot.aiCache ?? null,
      };
    }
    return await computeDashboardStatsLive();
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return emptyDashboardStats();
  }
}

interface PlatformStatsDoc {
  totalColleges: number;
  totalStudents: number;
  totalFaculty: number;
  totalAdmins: number;
  activeColleges: number;
  suspendedColleges: number;
  topColleges: Array<{
    id: string;
    name: string;
    code: string;
    studentCount: number;
    facultyCount: number;
    status: string;
  }>;
  updatedAt: string;
  aiCache?: { hits: number; misses: number; tokensServedFromCache: number } | null;
}

/** Reads `platform/stats`; returns null when it is missing or stale. */
async function readPlatformStats(): Promise<PlatformStatsDoc | null> {
  const snap = await getDoc(doc(db, "platform", "stats"));
  if (!snap.exists()) return null;
  const data = snap.data() as Partial<PlatformStatsDoc> & { updatedAt?: string };
  const updatedAtMs = data.updatedAt ? Date.parse(data.updatedAt) : Number.NaN;
  if (!Number.isFinite(updatedAtMs) || Date.now() - updatedAtMs > PLATFORM_STATS_MAX_AGE_MS) return null;
  return {
    totalColleges: Number(data.totalColleges) || 0,
    totalStudents: Number(data.totalStudents) || 0,
    totalFaculty: Number(data.totalFaculty) || 0,
    totalAdmins: Number(data.totalAdmins) || 0,
    activeColleges: Number(data.activeColleges) || 0,
    suspendedColleges: Number(data.suspendedColleges) || 0,
    topColleges: Array.isArray(data.topColleges) ? data.topColleges : [],
    updatedAt: String(data.updatedAt),
    aiCache: data.aiCache
      ? {
          hits: Number(data.aiCache.hits) || 0,
          misses: Number(data.aiCache.misses) || 0,
          tokensServedFromCache: Number(data.aiCache.tokensServedFromCache) || 0,
        }
      : null,
  };
}

function emptyDashboardStats() {
  return {
    stats: {
      totalColleges: 0,
      totalStudents: 0,
      totalFaculty: 0,
      totalAdmins: 0,
      activeColleges: 0,
      suspendedColleges: 0,
      newCollegesThisMonth: 0,
      revenueThisMonth: 0,
    },
    recentActivity: [] as RecentActivity[],
    topColleges: [] as TopCollege[],
  };
}

/** The pre-2.4 computation, kept as the fallback — but with counts instead of row downloads. */
async function computeDashboardStatsLive(): Promise<{
  stats: DashboardStats;
  recentActivity: RecentActivity[];
  topColleges: TopCollege[];
  updatedAt?: string;
  source?: "snapshot" | "live";
}> {
  try {
    const [totalColleges, totalStudents, totalFaculty, totalAdmins, activeColleges, suspendedColleges] =
      await Promise.all([
        getCountFromServer(collection(db, "colleges")),
        getCountFromServer(collection(db, "students")),
        getCountFromServer(collection(db, "faculty")),
        getCountFromServer(collection(db, "admins")),
        getCountFromServer(query(collection(db, "colleges"), where("status", "==", "active"))),
        getCountFromServer(query(collection(db, "colleges"), where("status", "==", "suspended"))),
      ]);

    // Only the top-college strip needs row data, and it is five rows.
    let colleges: ReturnType<typeof docToCollege>[] = [];
    try {
      const topSnap = await getDocs(
        query(collection(db, "colleges"), orderBy("studentCount", "desc"), limit(10)),
      );
      colleges = topSnap.docs.map(docToCollege);
    } catch {
      const allSnap = await getDocs(query(collection(db, "colleges"), limit(200)));
      colleges = allSnap.docs.map(docToCollege);
    }

    const topColleges: TopCollege[] = colleges
      .sort((a, b) => (b.studentCount || 0) - (a.studentCount || 0))
      .slice(0, 5)
      .map(c => ({
        id: c.id,
        name: c.name,
        code: c.code,
        studentCount: c.studentCount || 0,
        facultyCount: c.facultyCount || 0,
        students: c.studentCount,
        faculty: c.facultyCount,
        avgAttendance: 0,
        passRate: 0,
        score: 0,
        status: c.status,
      }));

    return {
      stats: {
        totalColleges: totalColleges.data().count,
        totalStudents: totalStudents.data().count,
        totalFaculty: totalFaculty.data().count,
        totalAdmins: totalAdmins.data().count,
        activeColleges: activeColleges.data().count,
        suspendedColleges: suspendedColleges.data().count,
        newCollegesThisMonth: 0,
        revenueThisMonth: 0,
      },
      recentActivity: [],
      topColleges,
      updatedAt: new Date().toISOString(),
      source: "live",
    };
  } catch (error) {
    console.error("Error computing dashboard stats:", error);
    return emptyDashboardStats();
  }
}

// ═══════════════════════════════════════════════════════════════════════
// COMPARISON API — REAL FIREBASE
// ═══════════════════════════════════════════════════════════════════════

export async function getCollegeComparison(collegeIds: string[]): Promise<ComparisonResult> {
  try {
    const colleges: CollegeMetric[] = [];

    for (const id of collegeIds) {
      const college = await getCollegeById(id);
      if (!college) continue;

      colleges.push({
        collegeId: college.id,
        collegeName: college.name,
        collegeCode: college.code,
        students: college.studentCount || 0,
        faculty: college.facultyCount || 0,
        avgAttendance: 0,
        avgScore: 0,
        passRate: 0,
        feeCollectionRate: 0,
        libraryUsage: 0,
        placementRate: 0,
        mentorRatio: 0,
        researchPapers: 0,
        trendAttendance: 0,
        trendScore: 0,
        trendPassRate: 0,
        percentileAttendance: 0,
        percentileScore: 0,
        percentilePassRate: 0,
      });
    }

    if (colleges.length < 2) {
      throw new SuperAdminApiError("At least 2 colleges required for comparison");
    }

    const values = colleges.map(c => c.avgAttendance);
    const average = values.reduce((a, b) => a + b, 0) / values.length || 0;
    const sorted = [...values].sort((a, b) => a - b);
    const median = sorted.length % 2 === 0
      ? (sorted[Math.floor(sorted.length / 2) - 1] + sorted[Math.floor(sorted.length / 2)]) / 2
      : sorted[Math.floor(sorted.length / 2)];
    const mean = average;
    const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length || 0;
    const stdDev = Math.sqrt(variance);

    const best = colleges.reduce((max, c) => (c.avgAttendance > max.avgAttendance ? c : max), colleges[0]);
    const worst = colleges.reduce((min, c) => (c.avgAttendance < min.avgAttendance ? c : min), colleges[0]);

    return { colleges, average, median, stdDev, best, worst };
  } catch (error) {
    throw new SuperAdminApiError(error instanceof Error ? error.message : "Comparison failed");
  }
}

export async function getBenchmarkData(collegeId: string): Promise<BenchmarkData[]> {
  return [
    { metric: "attendance", collegeValue: 0, averageValue: 0, topValue: 0, percentile: 0 },
    { metric: "score", collegeValue: 0, averageValue: 0, topValue: 0, percentile: 0 },
    { metric: "passRate", collegeValue: 0, averageValue: 0, topValue: 0, percentile: 0 },
  ];
}

export async function getCollegeComparisonTrend(
  collegeId: string | null,
  metric: string,
  timeRange: string
): Promise<Array<{ date: string; value: number }>> {
  return [];
}

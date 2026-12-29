// src/modules/superadmin/api/mappers.ts
// Split from superAdminApi.ts (barrel) — see superAdminApi.ts for the index.
import {
  DocumentData,
  QueryDocumentSnapshot,
} from "firebase/firestore";
import {
  College,
  Admin,
  Student,
  Faculty,
} from "../types/superAdmin";
// ═══════════════════════════════════════════════════════════════════════
// FIREBASE HELPERS
// ═══════════════════════════════════════════════════════════════════════

export function docToCollege(docSnap: QueryDocumentSnapshot<DocumentData>): College {
  const data = docSnap.data();
  return {
    id: docSnap.id,
    name: data.name || "",
    code: data.code || "",
    shortName: data.shortName,
    address: data.address,
    city: data.city,
    state: data.state,
    country: data.country,
    location: data.location,
    phone: data.phone,
    email: data.email,
    website: data.website,
    status: data.status || "active",
    plan: data.plan || "standard",
    billingCycle: data.billingCycle || "monthly",
    createdAt: data.createdAt?.toDate?.().toISOString() || new Date().toISOString(),
    updatedAt: data.updatedAt?.toDate?.().toISOString() || new Date().toISOString(),
    studentCount: data.studentCount || data.currentStudents || 0,
    facultyCount: data.facultyCount || 0,
    adminCount: data.adminCount || 0,
    currentStudents: data.currentStudents,
    currentFaculty: data.currentFaculty,
    courses: data.courses,
    subscriptionEnd: data.subscriptionEnd,
    logo: data.logo,
    universityId: data.universityId, universityName: data.universityName, universityCode: data.universityCode,
    managementType: data.managementType, autonomyStatus: data.autonomyStatus, district: data.district,
    offeredCourses: data.offeredCourses, vriddhiStatus: data.vriddhiStatus, vriddhiOnboardingDate: data.vriddhiOnboardingDate,
    schemeConfigurationRevision: data.schemeConfigurationRevision ?? 0, primarySchemePackId: data.primarySchemePackId ?? data.schemePackId ?? null,
    ...(data.pincode ? { pincode: data.pincode } : {}),
  } as College;
}

export function docToAdmin(docSnap: QueryDocumentSnapshot<DocumentData>): Admin {
  const data = docSnap.data();
  return {
    id: docSnap.id,
    name: data.name || "",
    email: data.email || "",
    role: data.role || "admin",
    collegeId: data.collegeId || "",
    collegeName: data.collegeName,
    collegeCode: data.collegeCode,
    status: data.status || "active",
    createdAt: data.createdAt?.toDate?.().toISOString() || new Date().toISOString(),
    lastLogin: data.lastLogin?.toDate?.().toISOString(),
    phone: data.phone,
    department: data.department,
  } as Admin;
}

export function docToStudent(docSnap: QueryDocumentSnapshot<DocumentData>): Student {
  const data = docSnap.data();
  const branch = String(data.branch || data.department || "").trim();
  return {
    id: docSnap.id,
    name: data.name || "",
    email: data.email || "",
    regNo: data.regNo || "",
    collegeId: data.collegeId || "",
    collegeName: data.collegeName,
    batch: data.batch || "",
    division: data.division || "",
    section: data.section || undefined,
    mentor: data.mentor,
    branch,
    department: branch,
    status: data.status || "active",
    createdAt: data.createdAt?.toDate?.().toISOString() || new Date().toISOString(),
    updatedAt: data.updatedAt?.toDate?.().toISOString(),
    phone: data.phone,
    avatar: data.avatar,
    uid: data.uid,
    // Platform access (undefined on rows imported before products existed).
    accessProductId: data.accessProductId || undefined,
    accessProductName: data.accessProductName || undefined,
    accessDurationMonths: data.accessDurationMonths ? Number(data.accessDurationMonths) : undefined,
    accessPrice: data.accessPrice !== undefined ? Number(data.accessPrice) : undefined,
    accessCurrency: data.accessCurrency || undefined,
    accessStart: data.accessStart || undefined,
    accessEnd: data.accessEnd || undefined,
  };
}

export function docToFaculty(docSnap: QueryDocumentSnapshot<DocumentData>): Faculty {
  const data = docSnap.data();
  const firstName = data.firstName || "";
  const lastName = data.lastName || "";
  const branches = Array.from(new Set(
    (Array.isArray(data.branches) && data.branches.length ? data.branches : [data.department])
      .map((value: unknown) => String(value || "").trim())
      .filter(Boolean)
  ));
  return {
    id: docSnap.id,
    facultyId: data.facultyId || docSnap.id,
    name: `${firstName} ${lastName}`.trim(),
    firstName,
    lastName,
    email: data.email || "",
    phone: data.phone || "",
    gender: data.gender || "",
    collegeId: data.collegeId || "",
    collegeName: data.collegeName || "",
    collegeCode: data.collegeCode || "",
    department: String(data.department || branches[0] || "").trim(),
    branches,
    designation: data.designation || "Assistant Professor",
    employmentType: data.employmentType || "FULL_TIME",
    ...(data.guestContract && typeof data.guestContract === 'object' ? { guestContract: data.guestContract as import('../types/superAdmin').GuestContract } : {}),
    joiningDate: data.joiningDate || "",
    qualification: data.qualification || "",
    specialization: data.specialization || "",
    subjectsUG: data.subjectsUG || [],
    subjectsPG: data.subjectsPG || [],
    experienceYears: data.experienceYears || 0,
    isHOD: data.isHOD || false,
    role: data.role || "faculty",
    status: data.status || "active",
    createdAt: data.createdAt?.toDate?.().toISOString() || new Date().toISOString(),
    updatedAt: data.updatedAt?.toDate?.().toISOString() || new Date().toISOString(),
    lastLogin: data.lastLogin?.toDate?.().toISOString(),
  };
}

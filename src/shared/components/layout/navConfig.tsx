// src/shared/components/layout/navConfig.tsx
// Navigation configuration for Layout: per-role sidebar entries, mobile tabs,
// label-key mapping and the drawer constants. Pure data (icons are JSX, hence
// .tsx) — extracted from Layout.tsx so the shell component stays focused on
// rendering/state. Paths must match the route tables exactly (see
// src/modules/admin/routes.tsx header note).

import type { ReactNode } from 'react';
import type { TranslationKey } from '../../i18n';
import type { UserRole } from '@/modules/auth/context/AuthContext';
import { canAccessAdminPath, type AccessSettings } from '@/modules/auth/permissions';
import {
  AccountBalance,
  AccountBalanceWallet,
  AdminPanelSettings,
  Assessment,
  Assignment,
  AssignmentTurnedIn,
  AttachMoney,
  AutoAwesome,
  Badge as BadgeIcon,
  BarChart as BarChartIcon,
  Business,
  CalendarToday,
  Campaign,
  CheckCircle,
  CreditCard as CreditCardIcon,
  Dashboard,
  Description,
  InstallMobile,
  Inventory2,
  Layers as LayersIcon,
  LocalLibrary,
  ManageAccounts,
  MonitorHeart as MonitorHeartIcon,
  NotificationsNone,
  People,
  PersonAdd,
  QuestionAnswer,
  ReceiptLong,
  School,
  Settings,
  ShoppingCart,
  Storefront,
  SupervisedUserCircle,
  SwapHoriz,
  TrendingUp,
  UploadFile,
} from '@mui/icons-material';

export const DRAWER_EXPANDED_WIDTH = 260;
export const DRAWER_COLLAPSED_WIDTH = 76;

export interface NavItem {
  label: string;
  path: string;
  icon: ReactNode;
  roles: string[];
  badge?: number;
  section?: string;
}

export const NAV_LABEL_KEYS: Record<string, TranslationKey> = {
  Dashboard: "nav.dashboard",
  Colleges: "nav.colleges",
  Universities: "nav.universities",
  "Create College": "nav.createCollege",
  Admins: "nav.admins",
  "Create Admin": "nav.createAdmin",
  "Manage Faculty": "nav.manageFaculty",
  "Import Faculty": "nav.importFaculty",
  "Manage Students": "nav.manageStudents",
  "Import Students": "nav.importStudents",
  Curriculum: "nav.curriculum",
  "Curriculum Insights": "nav.curriculumInsights",
  "Curriculum Progress": "nav.curriculumProgress",
  "Program Insights": "nav.programInsights",
  Comparison: "nav.comparison",
  Billing: "nav.billing",
  "System Health": "nav.systemHealth",
  Students: "nav.students",
  "360° View": "nav.view360",
  Attendance: "nav.attendance",
  "Faculty Attendance": "nav.facultyAttendance",
  Assessments: "nav.assessments",
  "Question Bank": "nav.questionBank",
  "Question Review": "nav.questionReview",
  "AI Question Generator": "nav.aiQuestionGenerator",
  "Paper Generator": "nav.paperGenerator",
  "Class Schedule": "nav.classSchedule",
  "Fee Management": "nav.feeManagement",
  Analytics: "nav.analytics",
  Journey: "nav.journey",
  Settings: "nav.settings",
  "HOD Dashboard": "nav.hodDashboard",
  "Department Students": "nav.departmentStudents",
  "Mark Attendance": "nav.markAttendance",
  "My Attendance": "nav.myAttendance",
  "Mark Student Attendance": "nav.markStudentAttendance",
  Academics: "nav.academics",
  Insights: "nav.insights",
  "Upload Materials": "nav.uploadMaterials",
  "Assessment Schedule": "nav.assessmentSchedule",
  "My Curriculum": "nav.myCurriculum",
  Topics: "nav.topics",
  Assignments: "nav.assignments",
  "Upload Material": "nav.uploadMaterial",
  "Generated Papers": "nav.generatedPapers",
  "Student Analysis": "nav.studentAnalysis",
  "Reschedule Class": "nav.rescheduleClass",
  Announcements: "nav.announcements",
  Calendar: "nav.calendar",
  "Mentored Students": "nav.mentoredStudents",
  "Attendance Overview": "nav.attendanceOverview",
  Institutions: "nav.institutions",
  "People & Access": "nav.peopleAccess",
  "Billing & Products": "nav.billingProducts",
  System: "nav.system",
};

export const navItems: NavItem[] = [
  { label: "Risk Alerts", path: "/admin/risk-alerts", icon: <NotificationsNone fontSize="small" />, roles: ["hod", "admin", "principal"], section: "Academic" },
  // ─── SUPER ADMIN ───
  { label: "Dashboard", path: "/superadmin/dashboard", icon: <Dashboard fontSize="small" />, roles: ["superadmin"], section: "Overview" },
  { label: "Colleges", path: "/superadmin/colleges", icon: <Business fontSize="small" />, roles: ["superadmin"], section: "Institutions" },
  { label: "Universities", path: "/superadmin/universities", icon: <AccountBalance fontSize="small" />, roles: ["superadmin"], section: "Institutions" },
  { label: "Create College", path: "/superadmin/colleges/new", icon: <PersonAdd fontSize="small" />, roles: ["superadmin"], section: "Institutions" },
  { label: "Admins", path: "/superadmin/admins", icon: <SupervisedUserCircle fontSize="small" />, roles: ["superadmin"], section: "User Management" },
  { label: "Create Admin", path: "/superadmin/admins/new", icon: <AdminPanelSettings fontSize="small" />, roles: ["superadmin"], section: "User Management" },
  { label: "Access Control", path: "/superadmin/access", icon: <AdminPanelSettings fontSize="small" />, roles: ["superadmin"], section: "User Management" },
  { label: "Platform Employees", path: "/superadmin/employees", icon: <BadgeIcon fontSize="small" />, roles: ["superadmin"], section: "User Management" },
  { label: "Manage Faculty", path: "/superadmin/faculty", icon: <People fontSize="small" />, roles: ["superadmin"], section: "User Management" },
  { label: "Import Faculty", path: "/superadmin/faculty/import", icon: <UploadFile fontSize="small" />, roles: ["superadmin"], section: "User Management" },
  { label: "Manage Students", path: "/superadmin/students", icon: <ManageAccounts fontSize="small" />, roles: ["superadmin"], section: "User Management" },
  { label: "Import Students", path: "/superadmin/students/import", icon: <UploadFile fontSize="small" />, roles: ["superadmin"], section: "User Management" },
  { label: "Regenerate Credentials", path: "/superadmin/credentials/regenerate", icon: <BadgeIcon fontSize="small" />, roles: ["superadmin"], section: "User Management" },
  { label: "Curriculum", path: "/superadmin/curriculum", icon: <School fontSize="small" />, roles: ["superadmin"], section: "Academic" },
  { label: "Workflow Inbox", path: "/admin/workflow-inbox", icon: <NotificationsNone fontSize="small" />, roles: ["superadmin"], section: "Academic" },
  // Prep Content Studio gets a first-class superadmin entry: it used to be
  // reachable only through /admin/settings → "AI Content & Cost" tab.
  { label: "Prep Content Studio", path: "/superadmin/prep-studio", icon: <AutoAwesome fontSize="small" />, roles: ["superadmin"], section: "Academic" },
  { label: "Question Bank", path: "/superadmin/question-bank", icon: <QuestionAnswer fontSize="small" />, roles: ["superadmin"], section: "Academic" },
  { label: "Comparison", path: "/superadmin/comparison", icon: <BarChartIcon fontSize="small" />, roles: ["superadmin"], section: "Billing & Products" },
  { label: "Billing", path: "/superadmin/billing", icon: <CreditCardIcon fontSize="small" />, roles: ["superadmin"], section: "Billing & Products" },
  // Products & Access MIS: the duration-and-price catalogue students are
  // onboarded onto, plus the subscription buckets and value per product.
  { label: "Products & Access MIS", path: "/superadmin/products", icon: <LayersIcon fontSize="small" />, roles: ["superadmin"], section: "Billing & Products" },
  { label: "System Management", path: "/superadmin/system-management", icon: <Settings fontSize="small" />, roles: ["superadmin"], section: "System" },
  { label: "System Health", path: "/superadmin/health", icon: <MonitorHeartIcon fontSize="small" />, roles: ["superadmin"], section: "System" },
  // Superadmin can open the shared Settings surface (hosted under /admin, whose
  // RoleRoute already allows 'superadmin') to reach "AI Content & Cost" controls.
  { label: "Settings", path: "/admin/settings", icon: <Settings fontSize="small" />, roles: ["superadmin"], section: "System" },

  // ─── ADMIN / PRINCIPAL ───
  { label: "Dashboard", path: "/admin/dashboard", icon: <Dashboard fontSize="small" />, roles: ["admin", "principal"], section: "Main" },
  { label: "Students", path: "/admin/students", icon: <People fontSize="small" />, roles: ["admin", "principal"], section: "Academic" },
  { label: "360° View", path: "/admin/view360", icon: <Assessment fontSize="small" />, roles: ["admin", "principal"], section: "Academic" },
  { label: "Attendance", path: "/admin/attendance", icon: <CalendarToday fontSize="small" />, roles: ["admin", "principal"], section: "Academic" },
  { label: "Faculty Attendance", path: "/admin/faculty-attendance", icon: <BadgeIcon fontSize="small" />, roles: ["admin", "principal"], section: "Academic" },
  { label: "Assessments", path: "/admin/test-reports", icon: <Assignment fontSize="small" />, roles: ["admin", "principal"], section: "Academic" },
  { label: "Grade Records", path: "/admin/grade-records", icon: <Assessment fontSize="small" />, roles: ["admin", "principal"], section: "Academic" },
  { label: "Semester Promotion", path: "/admin/promotion", icon: <Assessment fontSize="small" />, roles: ["admin", "principal"], section: "Academic" },
  { label: "Curriculum Insights", path: "/admin/academic-insights", icon: <School fontSize="small" />, roles: ["admin", "principal", "hod"], section: "Academic" },
  { label: "Curriculum Progress", path: "/admin/curriculum-progress", icon: <TrendingUp fontSize="small" />, roles: ["admin", "principal", "hod"], section: "Academic" },
  { label: "Prep Progress", path: "/admin/prep-progress", icon: <School fontSize="small" />, roles: ["admin", "principal", "hod"], section: "Academic" },
  { label: "Course Registration", path: "/admin/course-registration", icon: <AssignmentTurnedIn fontSize="small" />, roles: ["admin", "principal"], section: "Academic" },
  { label: "Question Bank", path: "/admin/question-bank", icon: <QuestionAnswer fontSize="small" />, roles: ["admin", "principal"], section: "Assessment Tools" },
  { label: "Paper Review", path: "/admin/paper-review", icon: <Description fontSize="small" />, roles: ["admin", "principal"], section: "Assessment Tools" },
  { label: "AI Question Generator", path: "/admin/ai-questions", icon: <AutoAwesome fontSize="small" />, roles: ["admin", "principal"], section: "Assessment Tools" },
  { label: "Paper Generator", path: "/admin/paper-generator", icon: <Description fontSize="small" />, roles: ["admin", "principal"], section: "Assessment Tools" },
  { label: "Timetable Workflow", path: "/admin/schedule-workflow", icon: <CalendarToday fontSize="small" />, roles: ["operations", "principal"], section: "Academic Workflow" },
  { label: "Curriculum Approvals", path: "/admin/curriculum-approvals", icon: <CheckCircle fontSize="small" />, roles: ["principal"], section: "Academic Workflow" },
  { label: "Workflow Inbox", path: "/admin/workflow-inbox", icon: <NotificationsNone fontSize="small" />, roles: ["principal", "operations"], section: "Academic Workflow" },
  { label: "Curriculum Mapping", path: "/admin/curriculum", icon: <School fontSize="small" />, roles: ["operations"], section: "Academic Workflow" },
  { label: "Admission Center", path: "/admin/admissions", icon: <People fontSize="small" />, roles: ["admin", "principal"], section: "Students" },
  { label: "Fee Management", path: "/admin/fee-management", icon: <AttachMoney fontSize="small" />, roles: ["principal"], section: "Finance" },
  { label: "Faculty Payroll", path: "/admin/payroll", icon: <AccountBalance fontSize="small" />, roles: ["principal"], section: "Finance" },
  { label: "Guest Faculty Billing", path: "/admin/guest-faculty-billing", icon: <BadgeIcon fontSize="small" />, roles: ["principal"], section: "Finance" },
  { label: "Finance Settings", path: "/admin/finance-settings", icon: <AttachMoney fontSize="small" />, roles: ["principal"], section: "Finance" },
  { label: "Analytics", path: "/admin/analytics", icon: <BarChartIcon fontSize="small" />, roles: ["admin", "principal"], section: "Insights" },
  { label: "Assignment Analytics", path: "/admin/assignment-analytics", icon: <Assignment fontSize="small" />, roles: ["admin", "principal"], section: "Insights" },
  { label: "Journey", path: "/admin/journey", icon: <TrendingUp fontSize="small" />, roles: ["admin", "principal"], section: "Insights" },
  { label: "Settings", path: "/admin/settings", icon: <Settings fontSize="small" />, roles: ["admin", "principal"], section: "Settings" },

  // ─── HOD ───
  { label: "HOD Dashboard", path: "/admin/hod-dashboard", icon: <Dashboard fontSize="small" />, roles: ["hod"], section: "Main" },
  { label: "Department Students", path: "/admin/students", icon: <People fontSize="small" />, roles: ["hod"], section: "Academic" },
  { label: "360° View", path: "/admin/view360", icon: <Assessment fontSize="small" />, roles: ["hod"], section: "Academic" },
  { label: "Attendance", path: "/admin/attendance", icon: <CalendarToday fontSize="small" />, roles: ["hod"], section: "Academic" },
  { label: "Faculty Attendance", path: "/admin/faculty-attendance", icon: <BadgeIcon fontSize="small" />, roles: ["hod"], section: "Academic" },
  { label: "Assessments", path: "/admin/test-reports", icon: <Assignment fontSize="small" />, roles: ["hod"], section: "Academic" },
  { label: "Grade Records", path: "/admin/grade-records", icon: <Assessment fontSize="small" />, roles: ["hod"], section: "Academic" },
  { label: "Question Bank", path: "/admin/question-bank", icon: <QuestionAnswer fontSize="small" />, roles: ["hod"], section: "Assessment Tools" },
  { label: "Paper Review", path: "/admin/paper-review", icon: <Description fontSize="small" />, roles: ["hod"], section: "Assessment Tools" },
  { label: "AI Question Generator", path: "/admin/ai-questions", icon: <AutoAwesome fontSize="small" />, roles: ["hod"], section: "Assessment Tools" },
  { label: "Paper Generator", path: "/admin/paper-generator", icon: <Description fontSize="small" />, roles: ["hod"], section: "Assessment Tools" },
  { label: "Timetable Workflow", path: "/admin/schedule-workflow", icon: <CalendarToday fontSize="small" />, roles: ["hod"], section: "Academic Workflow" },
  { label: "Workflow Inbox", path: "/admin/workflow-inbox", icon: <NotificationsNone fontSize="small" />, roles: ["hod"], section: "Academic Workflow" },
  { label: "Analytics", path: "/admin/analytics", icon: <BarChartIcon fontSize="small" />, roles: ["hod"], section: "Insights" },
  { label: "Assignment Analytics", path: "/admin/assignment-analytics", icon: <Assignment fontSize="small" />, roles: ["hod"], section: "Insights" },
  { label: "Journey", path: "/admin/journey", icon: <TrendingUp fontSize="small" />, roles: ["hod"], section: "Insights" },

  // ─── FACULTY ───
  // Faculty navigation is rendered from facultyNav (collapsible master
  // groups) instead of this flat list — see SidebarEntry below. Mentors
  // keep the flat list below.

  // ─── HOD ─── additional settings
  { label: "Settings", path: "/admin/settings", icon: <Settings fontSize="small" />, roles: ["hod"], section: "Settings" },

  // ─── MENTOR ───
  { label: "Dashboard", path: "/faculty/dashboard", icon: <Dashboard fontSize="small" />, roles: ["mentor"], section: "Overview" },
  { label: "Student Requests", path: "/faculty/appointments", icon: <People fontSize="small" />, roles: ["mentor"], section: "Overview" },
  { label: "Mentored Students", path: "/faculty/student-analysis", icon: <People fontSize="small" />, roles: ["mentor"], section: "Students" },
  { label: "360° View", path: "/faculty/view360", icon: <Assessment fontSize="small" />, roles: ["mentor"], section: "Students" },
  { label: "Attendance Overview", path: "/faculty/attendance", icon: <CalendarToday fontSize="small" />, roles: ["mentor"], section: "Attendance" },
  { label: "Settings", path: "/faculty/settings", icon: <Settings fontSize="small" />, roles: ["mentor"], section: "Settings" },
];

// ─── Faculty Collapsible Navigation ──────────────────────────────────────────
//
// Daily destinations stay visible; related tools live in compact accordions.
// Calendar has one home under Schedule, alongside rescheduling. Account tools
// share a group rather than extending the sidebar with several loose links.
// Every path here must exist in src/modules/faculty/routes.tsx — this is a
// navigation-only reorganisation; no routes were added, removed, or renamed.

export interface SidebarLeaf {
  label: string;
  path: string;
  icon: ReactNode;
}

export type SidebarEntry =
  | { kind: "link"; label: string; path: string; icon: ReactNode }
  | { kind: "group"; label: string; icon: ReactNode; children: SidebarLeaf[] };

// Reuse the existing role-filtered destinations rather than maintaining a
// second list of Super Admin paths. Shared /admin academic/settings entries
// belong here too; grouping never grants access or changes a route.
export const superadminItems = navItems.filter((item) => item.roles.includes("superadmin"));
export const superadminNav: SidebarEntry[] = [
  ...superadminItems.filter((item) => item.section === "Overview").map(({ label, path, icon }) => ({
    kind: "link" as const, label, path, icon,
  })),
  ...[
    { section: "Institutions", label: "Institutions", icon: <Business fontSize="small" /> },
    { section: "User Management", label: "People & Access", icon: <ManageAccounts fontSize="small" /> },
    { section: "Academic", label: "Academics", icon: <School fontSize="small" /> },
    { section: "Billing & Products", label: "Billing & Products", icon: <CreditCardIcon fontSize="small" /> },
    { section: "System", label: "System", icon: <Settings fontSize="small" /> },
  ].map(({ section, label, icon }) => ({
    kind: "group" as const,
    label,
    icon,
    children: superadminItems.filter((item) => item.section === section)
      .map(({ label, path, icon }) => ({ label, path, icon })),
  })),
];

export const facultyNav: SidebarEntry[] = [
  { kind: "link", label: "Dashboard", path: "/faculty/dashboard", icon: <Dashboard fontSize="small" /> },
  { kind: "link", label: "Journey", path: "/faculty/journey", icon: <TrendingUp fontSize="small" /> },
  { kind: "link", label: "Risk Alerts", path: "/faculty/risk-alerts", icon: <NotificationsNone fontSize="small" /> },

  {
    kind: "group",
    label: "Attendance",
    icon: <CalendarToday fontSize="small" />,
    children: [
      { label: "My Attendance", path: "/faculty/my-attendance", icon: <BadgeIcon fontSize="small" /> },
      { label: "Mark Student Attendance", path: "/faculty/attendance-marking", icon: <CheckCircle fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Students",
    icon: <People fontSize="small" />,
    children: [
      { label: "Student Requests", path: "/faculty/appointments", icon: <People fontSize="small" /> },
      { label: "Student Analysis", path: "/faculty/student-analysis", icon: <Assessment fontSize="small" /> },
      { label: "Prep Progress", path: "/faculty/prep-progress", icon: <School fontSize="small" /> },
      { label: "360° View", path: "/faculty/view360", icon: <Assessment fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Curriculum",
    icon: <School fontSize="small" />,
    children: [
      { label: "My Curriculum", path: "/faculty/curriculum", icon: <School fontSize="small" /> },
      { label: "Topics", path: "/faculty/topics", icon: <School fontSize="small" /> },
      { label: "Assignments", path: "/faculty/assignments", icon: <Assignment fontSize="small" /> },
      { label: "Upload Materials", path: "/faculty/upload-material", icon: <UploadFile fontSize="small" /> },
      { label: "Program Insights", path: "/faculty/insights", icon: <TrendingUp fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Schedule",
    icon: <CalendarToday fontSize="small" />,
    children: [
      { label: "My Weekly Schedule", path: "/faculty/schedule", icon: <CalendarToday fontSize="small" /> },
      { label: "Calendar", path: "/faculty/calendar", icon: <CalendarToday fontSize="small" /> },
      { label: "Reschedule Class", path: "/faculty/reschedule", icon: <CalendarToday fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Assessments",
    icon: <Assignment fontSize="small" />,
    children: [
      { label: "AI Question Generator", path: "/faculty/ai-questions", icon: <AutoAwesome fontSize="small" /> },
      { label: "Paper Generator", path: "/faculty/paper-generator", icon: <Description fontSize="small" /> },
      { label: "Generated Papers", path: "/faculty/papers", icon: <Description fontSize="small" /> },
      { label: "Question Bank", path: "/faculty/question-bank", icon: <QuestionAnswer fontSize="small" /> },
      { label: "Universal Bank", path: "/faculty/universal-bank", icon: <QuestionAnswer fontSize="small" /> },
      { label: "Assessment Schedule", path: "/faculty/assessments", icon: <Assignment fontSize="small" /> },
      { label: "Auto-Grading 5M/10M", path: "/faculty/auto-grading", icon: <Assessment fontSize="small" /> },
    ],
  },

  { kind: "link", label: "Announcements", path: "/faculty/announcements", icon: <Campaign fontSize="small" /> },
  {
    kind: "group",
    label: "Account",
    icon: <Settings fontSize="small" />,
    children: [
      { label: "My Salary", path: "/faculty/my-salary", icon: <AttachMoney fontSize="small" /> },
      { label: "Install App", path: "/faculty/install-app", icon: <InstallMobile fontSize="small" /> },
      { label: "Settings", path: "/faculty/settings", icon: <Settings fontSize="small" /> },
    ],
  },
];

/**
 * Principal — the original full college portal, with exactly three things
 * removed (per product decision): the question-paper pages (Paper Review,
 * Paper Generator), the Question Bank (which also hosts question approval),
 * and by extension the question review/approval surface. Those belong to the
 * department HOD (`hodNav` below). Everything else — students, attendance,
 * academics, university exams, assessments, grades, finance, insights —
 * stays exactly as it was.
 */
export const principalNav: SidebarEntry[] = [
  { kind: "link", label: "Risk Alerts", path: "/admin/risk-alerts", icon: <NotificationsNone fontSize="small" /> },
  { kind: "link", label: "Dashboard", path: "/admin/dashboard", icon: <Dashboard fontSize="small" /> },

  {
    kind: "group",
    label: "Students",
    icon: <People fontSize="small" />,
    children: [
      { label: "Students", path: "/admin/students", icon: <People fontSize="small" /> },
      { label: "Semester Promotion", path: "/admin/promotion", icon: <Assessment fontSize="small" /> },
      { label: "Course Registration", path: "/admin/course-registration", icon: <AssignmentTurnedIn fontSize="small" /> },
      { label: "360° View", path: "/admin/view360", icon: <Assessment fontSize="small" /> },
      { label: "Admission Center", path: "/admin/admissions", icon: <People fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Attendance",
    icon: <CalendarToday fontSize="small" />,
    children: [
      { label: "Attendance", path: "/admin/attendance", icon: <CalendarToday fontSize="small" /> },
      { label: "Faculty Attendance", path: "/admin/faculty-attendance", icon: <BadgeIcon fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Academics",
    icon: <School fontSize="small" />,
    children: [
      { label: "Curriculum Insights", path: "/admin/academic-insights", icon: <School fontSize="small" /> },
      { label: "Curriculum Progress", path: "/admin/curriculum-progress", icon: <TrendingUp fontSize="small" /> },
      { label: "Prep Progress", path: "/admin/prep-progress", icon: <School fontSize="small" /> },
      { label: "Curriculum Approvals", path: "/admin/curriculum-approvals", icon: <CheckCircle fontSize="small" /> },
      { label: "Timetable Workflow", path: "/admin/schedule-workflow", icon: <CalendarToday fontSize="small" /> },
      { label: "Workflow Inbox", path: "/admin/workflow-inbox", icon: <NotificationsNone fontSize="small" /> },
      { label: "Academic Calendar", path: "/admin/academic-calendar", icon: <CalendarToday fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "University Exams",
    icon: <AccountBalance fontSize="small" />,
    children: [
      { label: "Exam Management", path: "/admin/exam-management", icon: <Description fontSize="small" /> },
      { label: "UUCMS Integration", path: "/admin/uucms-integration", icon: <Business fontSize="small" /> },
      { label: "Academic Compliance", path: "/admin/bcu-compliance", icon: <CheckCircle fontSize="small" /> },
      { label: "Scheme Packs", path: "/admin/scheme-packs", icon: <AccountBalance fontSize="small" /> },
      { label: "Result Importer", path: "/admin/result-importer", icon: <Assessment fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Assessments",
    icon: <Assignment fontSize="small" />,
    children: [
      { label: "Assessments", path: "/admin/test-reports", icon: <Assignment fontSize="small" /> },
      { label: "Grade Records", path: "/admin/grade-records", icon: <Assessment fontSize="small" /> },
      { label: "Course Registration", path: "/admin/course-registration", icon: <AssignmentTurnedIn fontSize="small" /> },
      // REMOVED for principal (live in hodNav instead):
      //   Question Bank · Paper Review · Paper Generator
      { label: "AI Question Generator", path: "/admin/ai-questions", icon: <AutoAwesome fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Finance",
    icon: <AttachMoney fontSize="small" />,
    children: [
      { label: "Accounts Desk", path: "/admin/accounts", icon: <AccountBalanceWallet fontSize="small" /> },
      { label: "Fee Management", path: "/admin/fee-management", icon: <AttachMoney fontSize="small" /> },
      { label: "Faculty Payroll", path: "/admin/payroll", icon: <AccountBalance fontSize="small" /> },
      { label: "Guest Faculty Billing", path: "/admin/guest-faculty-billing", icon: <BadgeIcon fontSize="small" /> },
      { label: "Vendor Bills", path: "/admin/vendor-bills", icon: <ReceiptLong fontSize="small" /> },
      { label: "Library Fines", path: "/admin/library-fines", icon: <LocalLibrary fontSize="small" /> },
      { label: "Challan Management", path: "/admin/challans", icon: <Description fontSize="small" /> },
      { label: "Finance Reports", path: "/admin/finance-reports", icon: <BarChartIcon fontSize="small" /> },
      { label: "Finance Settings", path: "/admin/finance-settings", icon: <AttachMoney fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Library & Inventory",
    icon: <LocalLibrary fontSize="small" />,
    children: [
      { label: "Operations Desk", path: "/admin/operations", icon: <Dashboard fontSize="small" /> },
      { label: "Library", path: "/admin/library", icon: <LocalLibrary fontSize="small" /> },
      { label: "Inventory & Assets", path: "/admin/inventory", icon: <Inventory2 fontSize="small" /> },
      { label: "Purchase Requests", path: "/admin/purchase-requests", icon: <ShoppingCart fontSize="small" /> },
      { label: "Purchase Orders", path: "/admin/purchase-orders", icon: <ReceiptLong fontSize="small" /> },
      { label: "Vendors", path: "/admin/vendors", icon: <Storefront fontSize="small" /> },
      { label: "No-Dues", path: "/admin/no-dues", icon: <AssignmentTurnedIn fontSize="small" /> },
      { label: "Certificate Desk", path: "/admin/certificates", icon: <AssignmentTurnedIn fontSize="small" /> },
      { label: "Scholarship Desk", path: "/admin/scholarships", icon: <AssignmentTurnedIn fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Insights",
    icon: <TrendingUp fontSize="small" />,
    children: [
      { label: "Analytics", path: "/admin/analytics", icon: <BarChartIcon fontSize="small" /> },
      { label: "Assignment Analytics", path: "/admin/assignment-analytics", icon: <Assignment fontSize="small" /> },
      { label: "Journey", path: "/admin/journey", icon: <TrendingUp fontSize="small" /> },
    ],
  },

  { kind: "link", label: "Install App", path: "/admin/install-app", icon: <InstallMobile fontSize="small" /> },
  { kind: "link", label: "Settings", path: "/admin/settings", icon: <Settings fontSize="small" /> },
];

/**
 * Department HOD portal — shared by the `hod` role and the former `admin`
 * role (admin IS a department head now). Everything a department runs day to
 * day: students, attendance, academics, assessments & approvals (question
 * bank, paper review, AI papers), finance and insights. The university-exam
 * slice stays with the principal, exactly as before. Lands on
 * /admin/hod-dashboard (see ROLE_DASHBOARD).
 */
export const hodNav: SidebarEntry[] = [
  { kind: "link", label: "Risk Alerts", path: "/admin/risk-alerts", icon: <NotificationsNone fontSize="small" /> },
  { kind: "link", label: "HOD Dashboard", path: "/admin/hod-dashboard", icon: <Dashboard fontSize="small" /> },

  {
    kind: "group",
    label: "Students",
    icon: <People fontSize="small" />,
    children: [
      { label: "Students", path: "/admin/students", icon: <People fontSize="small" /> },
      { label: "360° View", path: "/admin/view360", icon: <Assessment fontSize="small" /> },
      { label: "Admission Center", path: "/admin/admissions", icon: <People fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Attendance",
    icon: <CalendarToday fontSize="small" />,
    children: [
      { label: "Attendance", path: "/admin/attendance", icon: <CalendarToday fontSize="small" /> },
      { label: "Faculty Attendance", path: "/admin/faculty-attendance", icon: <BadgeIcon fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Academics",
    icon: <School fontSize="small" />,
    children: [
      { label: "Curriculum Insights", path: "/admin/academic-insights", icon: <School fontSize="small" /> },
      { label: "Curriculum Progress", path: "/admin/curriculum-progress", icon: <TrendingUp fontSize="small" /> },
      { label: "Prep Progress", path: "/admin/prep-progress", icon: <School fontSize="small" /> },
      { label: "Timetable Workflow", path: "/admin/schedule-workflow", icon: <CalendarToday fontSize="small" /> },
      { label: "Workflow Inbox", path: "/admin/workflow-inbox", icon: <NotificationsNone fontSize="small" /> },
      { label: "Academic Calendar", path: "/admin/academic-calendar", icon: <CalendarToday fontSize="small" /> },
      { label: "Scheme Packs", path: "/admin/scheme-packs", icon: <AccountBalance fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Assessments",
    icon: <Assignment fontSize="small" />,
    children: [
      { label: "Assessments", path: "/admin/test-reports", icon: <Assignment fontSize="small" /> },
      { label: "Grade Records", path: "/admin/grade-records", icon: <Assessment fontSize="small" /> },
      { label: "Question Bank", path: "/admin/question-bank", icon: <QuestionAnswer fontSize="small" /> },
      { label: "Paper Review", path: "/admin/paper-review", icon: <Description fontSize="small" /> },
      { label: "AI Question Generator", path: "/admin/ai-questions", icon: <AutoAwesome fontSize="small" /> },
      { label: "Paper Generator", path: "/admin/paper-generator", icon: <Description fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Requests",
    icon: <ShoppingCart fontSize="small" />,
    children: [
      // HODs hold no finance access; departments raise purchase requests
      // that follow the college's approval chain.
      { label: "Purchase Requests", path: "/admin/purchase-requests", icon: <ShoppingCart fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Insights",
    icon: <TrendingUp fontSize="small" />,
    children: [
      { label: "Analytics", path: "/admin/analytics", icon: <BarChartIcon fontSize="small" /> },
      { label: "Assignment Analytics", path: "/admin/assignment-analytics", icon: <Assignment fontSize="small" /> },
      { label: "Journey", path: "/admin/journey", icon: <TrendingUp fontSize="small" /> },
    ],
  },

  { kind: "link", label: "Install App", path: "/admin/install-app", icon: <InstallMobile fontSize="small" /> },
  { kind: "link", label: "Settings", path: "/admin/settings", icon: <Settings fontSize="small" /> },
];

/**
 * Accounts team — the college finance office. Accounts always prepares and
 * processes payroll; the principal reviews submitted runs for approval.
 */
export const accountsNav: SidebarEntry[] = [
  { kind: "link", label: "Accounts Desk", path: "/admin/accounts", icon: <Dashboard fontSize="small" /> },
  {
    kind: "group",
    label: "Collections",
    icon: <AttachMoney fontSize="small" />,
    children: [
      { label: "Fee Management", path: "/admin/fee-management", icon: <AttachMoney fontSize="small" /> },
      { label: "Challan Management", path: "/admin/challans", icon: <Description fontSize="small" /> },
      { label: "Library Fines", path: "/admin/library-fines", icon: <LocalLibrary fontSize="small" /> },
    ],
  },
  {
    kind: "group",
    label: "Payments",
    icon: <AccountBalance fontSize="small" />,
    children: [
      { label: "Vendor Bills", path: "/admin/vendor-bills", icon: <ReceiptLong fontSize="small" /> },
      { label: "Guest Faculty Billing", path: "/admin/guest-faculty-billing", icon: <BadgeIcon fontSize="small" /> },
      { label: "Faculty Payroll", path: "/admin/payroll", icon: <AccountBalance fontSize="small" /> },
      { label: "Vendors", path: "/admin/vendors", icon: <Storefront fontSize="small" /> },
      { label: "Purchase Approvals", path: "/admin/purchase-requests", icon: <ShoppingCart fontSize="small" /> },
    ],
  },
  {
    kind: "group",
    label: "Reports",
    icon: <BarChartIcon fontSize="small" />,
    children: [
      { label: "Finance Reports", path: "/admin/finance-reports", icon: <BarChartIcon fontSize="small" /> },
      { label: "No-Dues", path: "/admin/no-dues", icon: <AssignmentTurnedIn fontSize="small" /> },
      { label: "Certificate Desk", path: "/admin/certificates", icon: <AssignmentTurnedIn fontSize="small" /> },
      { label: "Scholarship Desk", path: "/admin/scholarships", icon: <AssignmentTurnedIn fontSize="small" /> },
    ],
  },
  { kind: "link", label: "Finance Settings", path: "/admin/finance-settings", icon: <Settings fontSize="small" /> },
  { kind: "link", label: "Install App", path: "/admin/install-app", icon: <InstallMobile fontSize="small" /> },
];

/** Operations team — library, inventory, stores and purchasing. */
export const operationsNav: SidebarEntry[] = [
  { kind: "link", label: "Operations Desk", path: "/admin/operations", icon: <Dashboard fontSize="small" /> },
  { kind: "link", label: "Timetable Workflow", path: "/admin/schedule-workflow", icon: <CalendarToday fontSize="small" /> },
  { kind: "link", label: "Curriculum Mapping", path: "/admin/curriculum", icon: <School fontSize="small" /> },
  { kind: "link", label: "Workflow Inbox", path: "/admin/workflow-inbox", icon: <NotificationsNone fontSize="small" /> },
  {
    kind: "group",
    label: "Library",
    icon: <LocalLibrary fontSize="small" />,
    children: [
      { label: "Issue & Return", path: "/admin/library/desk", icon: <SwapHoriz fontSize="small" /> },
      { label: "Catalogue", path: "/admin/library/catalogue", icon: <LocalLibrary fontSize="small" /> },
      { label: "Loans & Renewals", path: "/admin/library/loans", icon: <Assignment fontSize="small" /> },
      { label: "Reservations", path: "/admin/library/reservations", icon: <CalendarToday fontSize="small" /> },
      { label: "Gate Register", path: "/admin/library/gate", icon: <People fontSize="small" /> },
      { label: "Stock Verification", path: "/admin/library/stock", icon: <CheckCircle fontSize="small" /> },
      { label: "Library Reports", path: "/admin/library/reports", icon: <BarChartIcon fontSize="small" /> },
      { label: "Library Settings", path: "/admin/library/settings", icon: <Settings fontSize="small" /> },
      { label: "Library Fines", path: "/admin/library-fines", icon: <AttachMoney fontSize="small" /> },
    ],
  },
  {
    kind: "group",
    label: "Inventory",
    icon: <Inventory2 fontSize="small" />,
    children: [
      { label: "Assets", path: "/admin/inventory/assets", icon: <Inventory2 fontSize="small" /> },
      { label: "Consumables & Stock", path: "/admin/inventory/stock", icon: <Inventory2 fontSize="small" /> },
      { label: "Inventory Settings", path: "/admin/inventory/settings", icon: <Settings fontSize="small" /> },
    ],
  },
  {
    kind: "group",
    label: "Purchasing",
    icon: <ShoppingCart fontSize="small" />,
    children: [
      { label: "Purchase Requests", path: "/admin/purchase-requests", icon: <ShoppingCart fontSize="small" /> },
      { label: "Purchase Orders & GRN", path: "/admin/purchase-orders", icon: <ReceiptLong fontSize="small" /> },
      { label: "Vendors", path: "/admin/vendors", icon: <Storefront fontSize="small" /> },
    ],
  },
  { kind: "link", label: "No-Dues", path: "/admin/no-dues", icon: <AssignmentTurnedIn fontSize="small" /> },
  { kind: "link", label: "Certificate Desk", path: "/admin/certificates", icon: <AssignmentTurnedIn fontSize="small" /> },
  { kind: "link", label: "Scholarship Desk", path: "/admin/scholarships", icon: <AssignmentTurnedIn fontSize="small" /> },
  { kind: "link", label: "Install App", path: "/admin/install-app", icon: <InstallMobile fontSize="small" /> },
];

/** Drop /admin entries the role may not open using the fixed role permissions. */
export function filterNavForRole(entries: SidebarEntry[] | undefined, role: UserRole, access: AccessSettings): SidebarEntry[] | null {
  if (!entries) return null;
  const ok = (path: string) => !path.startsWith('/admin') || canAccessAdminPath(role, path, access);
  const out: SidebarEntry[] = [];
  for (const entry of entries) {
    if (entry.kind === 'link') {
      if (ok(entry.path)) out.push(entry);
    } else {
      const children = entry.children.filter(c => ok(c.path));
      if (children.length) out.push({ ...entry, children });
    }
  }
  return out;
}

/** Roles whose sidebar renders as collapsible master groups. */
/**
 * Vriddhi platform employee: the academic workspace only. Every /admin path
 * below is admitted for the employee role by canAccessAdminPath (and the
 * institution-only pages are excluded there), so the sidebar and the route
 * gate cannot drift apart. Paths under /faculty are the shareable academic
 * pages that key off the acting uid, which is exactly how an employee works
 * "as faculty" in the active college.
 */
export const employeeNav: SidebarEntry[] = [
  { kind: "link", label: "Dashboard", path: "/employee/dashboard", icon: <Dashboard fontSize="small" /> },

  {
    kind: "group",
    label: "Scheduling",
    icon: <CalendarToday fontSize="small" />,
    children: [
      { label: "My Weekly Schedule", path: "/faculty/schedule", icon: <CalendarToday fontSize="small" /> },
      { label: "Attendance", path: "/admin/attendance", icon: <CheckCircle fontSize="small" /> },
      { label: "Faculty Attendance", path: "/admin/faculty-attendance", icon: <BadgeIcon fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Curriculum",
    icon: <School fontSize="small" />,
    children: [
      { label: "Curriculum Progress", path: "/admin/curriculum-progress", icon: <School fontSize="small" /> },
      { label: "My Curriculum", path: "/faculty/curriculum", icon: <School fontSize="small" /> },
      { label: "Academic Calendar", path: "/admin/academic-calendar", icon: <CalendarToday fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Assessments & Papers",
    icon: <Assignment fontSize="small" />,
    children: [
      { label: "Assessments", path: "/admin/assessments", icon: <Assignment fontSize="small" /> },
      { label: "Schedule Test", path: "/admin/schedule-tests", icon: <Assignment fontSize="small" /> },
      { label: "Question Bank", path: "/admin/question-bank", icon: <QuestionAnswer fontSize="small" /> },
      { label: "Question Generator", path: "/admin/ai-questions", icon: <AutoAwesome fontSize="small" /> },
      { label: "Paper Generator", path: "/admin/paper-generator", icon: <Description fontSize="small" /> },
      { label: "Paper Review", path: "/admin/paper-review", icon: <Description fontSize="small" /> },
      { label: "Paper Builder", path: "/admin/papers/builder", icon: <Description fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Students",
    icon: <People fontSize="small" />,
    children: [
      { label: "Students", path: "/admin/students", icon: <People fontSize="small" /> },
      { label: "360° View", path: "/admin/view360", icon: <Assessment fontSize="small" /> },
    ],
  },

  {
    kind: "group",
    label: "Results & Reports",
    icon: <TrendingUp fontSize="small" />,
    children: [
      { label: "Grade Records", path: "/admin/grade-records", icon: <Assignment fontSize="small" /> },
      { label: "Test Reports", path: "/admin/test-reports", icon: <BarChartIcon fontSize="small" /> },
      { label: "Analytics", path: "/admin/analytics", icon: <BarChartIcon fontSize="small" /> },
    ],
  },
];

export const collapsibleNavByRole: Partial<Record<string, SidebarEntry[]>> = {
  superadmin: superadminNav,
  faculty: facultyNav,
  employee: employeeNav,
  // Admin ≡ department HOD: they get the HOD portal, not a separate admin
  // surface. Principal gets the deliberately minimal university-exam nav.
  admin: hodNav,
  hod: hodNav,
  principal: principalNav,
  accounts: accountsNav,
  operations: operationsNav,
};

// ─── Phone chrome (parity with the student portal) ───────────────────────────
//
// The student portal replaced the "desktop sidebar squeezed into a phone"
// with a compact top bar, a thumb-reachable bottom tab bar and a "More"
// sheet. The staff portals (faculty, principal, admin — plus HOD, mentor and
// superadmin, which share this layout) get the same treatment: the two
// breakpoints meet at MUI's `md` (900px), where the permanent drawer takes
// over. Every path referenced here already exists in the role's nav above.

export interface MobileTab {
  label: string;
  path: string;
  icon: ReactNode;
  /** Extra route spellings that should light this tab up (active state only). */
  aliases?: string[];
}

export interface MobileNavItem {
  label: string;
  path: string;
  icon: ReactNode;
}

export interface MobileNavSection {
  label: string;
  items: MobileNavItem[];
}

/** The four destinations a role reaches with a thumb, plus "More". */
export const mobileTabsByRole: Record<string, MobileTab[]> = {
  employee: [
    { label: "Dashboard", path: "/employee/dashboard", icon: <Dashboard fontSize="small" /> },
    {
      label: "Scheduling",
      path: "/faculty/schedule",
      icon: <CalendarToday fontSize="small" />,
      aliases: ["/admin/attendance"],
    },
    {
      label: "Curriculum",
      path: "/faculty/curriculum",
      icon: <School fontSize="small" />,
      aliases: ["/admin/curriculum-progress"],
    },
    {
      label: "Assessments",
      path: "/admin/assessments",
      icon: <Assignment fontSize="small" />,
      aliases: ["/admin/schedule-tests", "/admin/question-bank", "/admin/paper-generator"],
    },
  ],
  faculty: [
    { label: "Dashboard", path: "/faculty/dashboard", icon: <Dashboard fontSize="small" /> },
    {
      label: "Attendance",
      path: "/faculty/my-attendance",
      icon: <CheckCircle fontSize="small" />,
      aliases: ["/faculty/attendance", "/faculty/attendance-marking", "/faculty/self-attendance"],
    },
    {
      label: "Students",
      path: "/faculty/student-analysis",
      icon: <People fontSize="small" />,
      aliases: ["/faculty/appointments", "/faculty/student-requests", "/faculty/view360"],
    },
    { label: "Assessments", path: "/faculty/assessments", icon: <Assignment fontSize="small" /> },
  ],
  mentor: [
    { label: "Dashboard", path: "/faculty/dashboard", icon: <Dashboard fontSize="small" /> },
    {
      label: "Student Requests",
      path: "/faculty/appointments",
      icon: <People fontSize="small" />,
      aliases: ["/faculty/student-requests"],
    },
    { label: "Students", path: "/faculty/student-analysis", icon: <Assessment fontSize="small" /> },
    { label: "Attendance", path: "/faculty/attendance", icon: <CalendarToday fontSize="small" /> },
  ],
  admin: [
    // Admin is a department HOD — same landing and tabs as `hod`.
    { label: "HOD Dashboard", path: "/admin/hod-dashboard", icon: <Dashboard fontSize="small" /> },
    { label: "Students", path: "/admin/students", icon: <People fontSize="small" /> },
    { label: "Attendance", path: "/admin/attendance", icon: <CalendarToday fontSize="small" /> },
    { label: "Assessments", path: "/admin/test-reports", icon: <Assignment fontSize="small" /> },
  ],
  principal: [
    // Original four tabs — the question/paper pages are NOT tabs, so nothing
    // to remove here; they were dropped from principalNav (the More sheet).
    { label: "Dashboard", path: "/admin/dashboard", icon: <Dashboard fontSize="small" /> },
    { label: "Students", path: "/admin/students", icon: <People fontSize="small" /> },
    { label: "Attendance", path: "/admin/attendance", icon: <CalendarToday fontSize="small" /> },
    { label: "Assessments", path: "/admin/test-reports", icon: <Assignment fontSize="small" /> },
  ],
  hod: [
    { label: "HOD Dashboard", path: "/admin/hod-dashboard", icon: <Dashboard fontSize="small" /> },
    { label: "Students", path: "/admin/students", icon: <People fontSize="small" /> },
    { label: "Attendance", path: "/admin/attendance", icon: <CalendarToday fontSize="small" /> },
    { label: "Assessments", path: "/admin/test-reports", icon: <Assignment fontSize="small" /> },
  ],
  accounts: [
    { label: "Desk", path: "/admin/accounts", icon: <Dashboard fontSize="small" /> },
    { label: "Fees", path: "/admin/fee-management", icon: <AttachMoney fontSize="small" /> },
    { label: "Bills", path: "/admin/vendor-bills", icon: <ReceiptLong fontSize="small" /> },
    { label: "Reports", path: "/admin/finance-reports", icon: <BarChartIcon fontSize="small" /> },
  ],
  operations: [
    { label: "Desk", path: "/admin/operations", icon: <Dashboard fontSize="small" /> },
    { label: "Issue/Return", path: "/admin/library/desk", icon: <SwapHoriz fontSize="small" />, aliases: ["/admin/library"] },
    { label: "Inventory", path: "/admin/inventory/assets", icon: <Inventory2 fontSize="small" />, aliases: ["/admin/inventory"] },
    { label: "Purchasing", path: "/admin/purchase-orders", icon: <ShoppingCart fontSize="small" />, aliases: ["/admin/purchase-requests", "/admin/vendors"] },
  ],
  superadmin: [
    { label: "Dashboard", path: "/superadmin/dashboard", icon: <Dashboard fontSize="small" /> },
    { label: "Colleges", path: "/superadmin/colleges", icon: <Business fontSize="small" /> },
    { label: "Admins", path: "/superadmin/admins", icon: <SupervisedUserCircle fontSize="small" /> },
    { label: "Universities", path: "/superadmin/universities", icon: <AccountBalance fontSize="small" /> },
  ],
};

/** True when the current location points at this nav path. */
export function isNavPathActive(pathname: string, path: string): boolean {
  return pathname === path || pathname.startsWith(`${path}/`);
}

// src/modules/superadmin/api/superAdminApi.ts
// Cleaned - No mock data. Connects to Firebase Firestore.
// All types imported from ../types/superAdmin.ts (single source of truth)
//
// Barrel module. The implementation was split by domain into sibling files
// (colleges, admins, students, imports, faculty, stats, subscriptions,
// system, credentials, authUsers) when the single file passed 2,500 lines;
// mappers.ts/shared.ts hold the cross-domain helpers. Import paths for
// existing consumers are unchanged — everything below re-exports them.

export * from './authUsers';
export * from './colleges';
export * from './admins';
export * from './students';
export * from './imports';
export * from './faculty';
export * from './stats';
export * from './subscriptions';
export * from './system';
export * from './credentials';

export {
  SuperAdminApiError,
  type PaginatedResult,
  type College,
  type CreateCollegeInput,
  type Admin,
  type Student,
  type BulkStudentAcademicUpdateInput,
  type BulkStudentAcademicUpdateResult,
  type ImportResult,
  type Faculty,
  type CreateFacultyInput,
  type CreateFacultyResult,
  type UpdateFacultyInput,
  type DashboardStats,
  type RecentActivity,
  type TopCollege,
  type ComparisonFilter,
  type CollegeMetric,
  type ComparisonResult,
  type BenchmarkData,
  type SubscriptionPlan,
  type PlanType,
  type BillingCycle,
  type CollegeSubscription,
  type PaymentStatus,
  type PaymentHistory,
  type RenewalAlert,
  type SystemHealthStatus,
  type SlowQuery,
  type ErrorLog,
  type PerformanceMetric,
  type HealthStatus,
  type ServiceHealth,
  type HealthAlert,
  type EmploymentType,
  type SystemConfig,
  type SystemAuditLog,
} from '../types/superAdmin';

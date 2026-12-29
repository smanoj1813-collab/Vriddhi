// src/modules/superadmin/api/subscriptions.ts
// Split from superAdminApi.ts (barrel) — see superAdminApi.ts for the index.
import {
  collection,
  doc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
} from "firebase/firestore";
import { db } from '@/Firebase/data';
import {
  SuperAdminApiError,
  PaginatedResult,
  SubscriptionPlan,
  PlanType,
  BillingCycle,
  CollegeSubscription,
  PaymentStatus,
  PaymentHistory,
  RenewalAlert,
} from "../types/superAdmin";
// ═══════════════════════════════════════════════════════════════════════
// SUBSCRIPTION API — REAL FIREBASE
// ═══════════════════════════════════════════════════════════════════════

export async function getCollegeSubscriptions(): Promise<CollegeSubscription[]> {
  try {
    const snapshot = await getDocs(collection(db, "subscriptions"));
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.().toISOString() || new Date().toISOString(),
        updatedAt: data.updatedAt?.toDate?.().toISOString() || new Date().toISOString(),
      } as CollegeSubscription;
    });
  } catch (error) {
    console.error("Error fetching subscriptions:", error);
    return [];
  }
}

export async function getPaymentHistory(
  options?: { collegeId?: string; limit?: number; status?: PaymentStatus }
): Promise<PaginatedResult<PaymentHistory>> {
  try {
    let q = query(collection(db, "payments"), orderBy("createdAt", "desc"));

    if (options?.collegeId) {
      q = query(q, where("collegeId", "==", options.collegeId));
    }
    if (options?.status) {
      q = query(q, where("status", "==", options.status));
    }

    const snapshot = await getDocs(q);
    const items = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.().toISOString() || new Date().toISOString(),
      } as PaymentHistory;
    });

    return { items, data: items, total: items.length, hasMore: false };
  } catch (error) {
    console.error("Error fetching payments:", error);
    return { items: [], data: [], total: 0, hasMore: false };
  }
}

export async function getRenewalAlerts(): Promise<RenewalAlert[]> {
  try {
    const snapshot = await getDocs(collection(db, "subscriptions"));
    const now = new Date();

    return snapshot.docs
      .map(doc => {
        const data = doc.data();
        const nextDate = new Date(data.nextBillingDate);
        const daysUntilExpiry = Math.ceil((nextDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        let status: "info" | "warning" | "urgent" = "info";
        if (daysUntilExpiry <= 7) status = "urgent";
        else if (daysUntilExpiry <= 30) status = "warning";

        return {
          id: `alert-${doc.id}`,
          collegeId: data.collegeId,
          collegeName: data.collegeName,
          planName: data.plan?.name || "",
          daysUntilExpiry,
          currentPlan: data.plan?.type || "standard",
          amount: data.plan?.price || 0,
          status,
          autoRenewEnabled: data.autoRenew || false,
        } as RenewalAlert;
      })
      .filter(alert => alert.daysUntilExpiry <= 30);
  } catch (error) {
    console.error("Error fetching renewal alerts:", error);
    return [];
  }
}

export async function updateSubscriptionPlan(
  collegeId: string,
  plan: PlanType,
  billingCycle: BillingCycle
): Promise<void> {
  await updateDoc(doc(db, "subscriptions", collegeId), {
    plan,
    billingCycle,
    updatedAt: Timestamp.now(),
  });
}

// ═══════════════════════════════════════════════════════════════════════
// PLAN ID MAPPING HELPER
// ═══════════════════════════════════════════════════════════════════════
const PLAN_ID_MAP: Record<string, { plan: PlanType; billingCycle: BillingCycle }> = {
  "plan-1": { plan: "basic", billingCycle: "monthly" },
  "plan-2": { plan: "standard", billingCycle: "monthly" },
  "plan-3": { plan: "premium", billingCycle: "quarterly" },
  "plan-4": { plan: "enterprise", billingCycle: "yearly" },
};

export async function updateSubscriptionPlanById(
  collegeId: string,
  planId: string
): Promise<void> {
  const mapping = PLAN_ID_MAP[planId];
  if (!mapping) {
    throw new SuperAdminApiError(`Unknown plan ID: ${planId}`);
  }
  return updateSubscriptionPlan(collegeId, mapping.plan, mapping.billingCycle);
}

// ═══════════════════════════════════════════════════════════════════════
// ADDITIONAL EXPORTS
// ═══════════════════════════════════════════════════════════════════════
export async function getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
  try {
    const snapshot = await getDocs(collection(db, "subscriptionPlans"));
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    } as SubscriptionPlan));
  } catch (error) {
    console.error("Error fetching subscription plans:", error);
    return [];
  }
}

export async function toggleAutoRenew(subscriptionId: string, enabled: boolean): Promise<void> {
  await updateDoc(doc(db, "subscriptions", subscriptionId), {
    autoRenew: enabled,
    updatedAt: Timestamp.now(),
  });
}

export async function sendRenewalReminder(collegeId: string): Promise<void> {
  console.log(`Sending renewal reminder to college ${collegeId}`);
}

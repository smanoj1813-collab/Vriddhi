// src/modules/superadmin/api/shared.ts
// Split from superAdminApi.ts (barrel) — see superAdminApi.ts for the index.
import {
  addDoc,
  updateDoc,
} from "firebase/firestore";
// ═══════════════════════════════════════════════════════════════════════
// STRIP UNDEFINED / NULL — prevents Firestore addDoc/updateDoc errors
// ═══════════════════════════════════════════════════════════════════════
export function stripUndefined(obj: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(obj).filter(([_, v]) => v !== undefined && v !== null)
  );
}

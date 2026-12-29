// src/modules/superadmin/api/authUsers.ts
// Split from superAdminApi.ts (barrel) — see superAdminApi.ts for the index.
// ═══════════════════════════════════════════════════════════════════════
// FIREBASE AUTH REST API — create users without affecting current session
// ═══════════════════════════════════════════════════════════════════════

const FIREBASE_API_KEY = import.meta.env.VITE_FIREBASE_API_KEY;

export async function createFirebaseAuthUser(email: string, password: string): Promise<string> {
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    }
  );
  const data = await res.json();
  if (!res.ok) {
    // Never silently adopt a pre-existing account: doing so returned the old
    // uid WITHOUT resetting its password, so the temp password the importer
    // displayed never worked. Bulk import reclaims such orphans server-side
    // (bulkProvisionStaff / bulkCreateStudentAccounts); single-account callers
    // must surface the conflict instead of masking it.
    if (data.error?.message === 'EMAIL_EXISTS') {
      throw new Error('EMAIL_EXISTS');
    }
    throw new Error(data.error?.message || 'Failed to create Firebase Auth user');
  }
  return data.localId;
}

function generateTempPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
  // Rejection sampling: bytes >= limit would bias the modulo, so redraw.
  const limit = 256 - (256 % chars.length);
  const out: string[] = [];
  while (out.length < 14) {
    const bytes = new Uint8Array(14);
    crypto.getRandomValues(bytes);
    for (const b of bytes) {
      if (b < limit && out.length < 14) out.push(chars[b % chars.length]);
    }
  }
  return out.join("");
}

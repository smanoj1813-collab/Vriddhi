// Shared unknown-error narrowing helpers.
// Catch clauses are typed `unknown`; these extract message/code without `any`.

/** Human-readable message from an unknown thrown value. */
export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string' && error) return error;
  return 'Unknown error';
}

/** Firestore-style `code` property (e.g. 'failed-precondition') from an unknown thrown value. */
export function errorCode(error: unknown): string | undefined {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}

/** True when the error is Firestore's missing/composite-index error. */
export function isMissingIndexError(error: unknown): boolean {
  return errorMessage(error).includes('requires an index') || errorCode(error) === 'failed-precondition';
}

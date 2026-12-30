/** Message from an unknown thrown value, with the call site's fallback. */
export const errText = (err: unknown, fallback: string): string =>
  err instanceof Error && err.message ? err.message : fallback;

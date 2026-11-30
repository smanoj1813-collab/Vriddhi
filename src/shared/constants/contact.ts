// src/shared/constants/contact.ts
// ─────────────────────────────────────────────────────────────────────────────
// SINGLE SOURCE OF TRUTH for the public contact address.
//
// Set CONTACT_EMAIL to the address the college wants public (for example
// 'hello@vriddhiuniversity.com') and the landing page's contact section starts
// offering a real "Email us" action immediately — no other file needs editing.
//
// While it is empty:
//   * no mailto link is rendered anywhere, so the public page can never show a
//     dead or invented address;
//   * the contact section still appears, with its copy and the FAQ link, so the
//     page does not gain an empty band;
//   * the domain is never guessed. An address is either supplied by the college
//     or it is not shown at all.
// ─────────────────────────────────────────────────────────────────────────────

/** Public contact address. Empty until the college supplies one. */
export const CONTACT_EMAIL = '';

/**
 * True when a contact address is configured. Render mail-to actions only when
 * this is true — a mailto with no recipient opens a blank compose window, which
 * is worse than no button at all.
 */
export const hasContactEmail = CONTACT_EMAIL.trim().length > 0;

/** A mailto: href for the configured address, or undefined when none is set. */
export function contactMailtoUrl(subject?: string): string | undefined {
  const address = CONTACT_EMAIL.trim();
  if (!address) return undefined;
  const query = subject ? `?subject=${encodeURIComponent(subject)}` : '';
  return `mailto:${address}${query}`;
}

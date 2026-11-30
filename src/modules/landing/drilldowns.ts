import { LANDING_ROLES, type LandingRoleId } from './roles';
import type { TranslationKey } from '@/shared/i18n/translations';

/**
 * Public, static drill-down copy. This module intentionally does not import
 * the course catalog or any tenant data. It describes capabilities already
 * present in the product while keeping course titles behind student sign-in.
 *
 * Shape and text are separated: this file declares which strings a drill-down
 * needs, and the shared dictionaries hold the wording under `landing.drill.*`,
 * so the public page reads in every supported language from one definition.
 */
export type PlatformDrilldownId = 'academics' | 'assessments' | 'campus-operations';

export type DrilldownSelection =
  | { kind: 'platform'; id: PlatformDrilldownId }
  | { kind: 'role'; id: LandingRoleId }
  | { kind: 'upskilling' };

export interface DrilldownHighlight {
  titleKey: TranslationKey;
  descriptionKey: TranslationKey;
}

export interface DrilldownStep {
  labelKey: TranslationKey;
  descriptionKey: TranslationKey;
}

export type DrilldownAction =
  | { type: 'roles' }
  | { type: 'role-login'; roleId: LandingRoleId }
  | { type: 'courses' };

export interface DrilldownContent {
  eyebrow: TranslationKey;
  title: TranslationKey;
  intro: TranslationKey;
  highlights: DrilldownHighlight[];
  workflow: DrilldownStep[];
  roleIds: readonly LandingRoleId[];
  note: TranslationKey;
  action: DrilldownAction;
}

/** Copy for one drill-down, expressed as translation keys. */
function content(
  id: string,
  roleIds: readonly LandingRoleId[],
  action: DrilldownAction,
): DrilldownContent {
  const key = (suffix: string) => `landing.drill.${id}.${suffix}` as TranslationKey;
  return {
    eyebrow: key('eyebrow'),
    title: key('title'),
    intro: key('intro'),
    note: key('note'),
    highlights: [1, 2, 3, 4].map((n) => ({
      titleKey: key(`h${n}Title`),
      descriptionKey: key(`h${n}Body`),
    })),
    workflow: [1, 2, 3].map((n) => ({
      labelKey: key(`w${n}Label`),
      descriptionKey: key(`w${n}Body`),
    })),
    roleIds,
    action,
  };
}

const PLATFORM_CONTENT: Record<PlatformDrilldownId, DrilldownContent> = {
  'academics': content('academics', ['operations', 'hod', 'principal', 'faculty', 'students'], { type: 'roles' }),
  'assessments': content('assessments', ['faculty', 'hod', 'principal', 'students'], { type: 'roles' }),
  'campus-operations': content('campus-operations', ['operations', 'finance', 'principal', 'students'], { type: 'roles' }),
};

const ROLE_CONTENT: Record<LandingRoleId, DrilldownContent> = {
  principal: content('principal', ['principal', 'hod', 'faculty', 'operations', 'finance', 'students'], { type: 'role-login', roleId: 'principal' }),
  hod: content('hod', ['hod', 'principal', 'faculty', 'operations'], { type: 'role-login', roleId: 'hod' }),
  faculty: content('faculty', ['faculty', 'hod', 'students', 'principal'], { type: 'role-login', roleId: 'faculty' }),
  operations: content('operations', ['operations', 'hod', 'principal', 'finance', 'students'], { type: 'role-login', roleId: 'operations' }),
  finance: content('finance', ['finance', 'principal', 'operations', 'students'], { type: 'role-login', roleId: 'finance' }),
  students: content('students', ['students', 'faculty', 'hod', 'finance', 'operations'], { type: 'role-login', roleId: 'students' }),
};

const UPSKILLING_CONTENT: DrilldownContent = content('upskilling', ['students'], { type: 'courses' });

export function getDrilldownContent(selection: DrilldownSelection): DrilldownContent {
  if (selection.kind === 'platform') return PLATFORM_CONTENT[selection.id];
  if (selection.kind === 'role') return ROLE_CONTENT[selection.id];
  return UPSKILLING_CONTENT;
}

/**
 * The role's English label. Use `useTranslation()` with `labelKey` for display;
 * this stays for tests and other framework-free callers.
 */
export function roleLabelForDrilldown(roleId: LandingRoleId): string {
  return LANDING_ROLES.find((role) => role.id === roleId)?.label ?? roleId;
}

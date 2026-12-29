// src/shared/i18n/translations.ts
//
// Dictionary registry + lazy locale loading.
//
// English is bundled eagerly (default language, universal fallback). Every
// other locale (~375 KB of source across hi/kn/ta/te/ml) used to ship in the
// entry chunk for every visitor, including the majority who never switch
// language. Locales now live in ./locales/*.ts and load on demand via
// `loadDictionary`; until a locale arrives, `translate` falls back to
// English (the same fallback a missing key already used), and
// LanguageProvider re-renders when the chunk lands.
//
// The old synchronous `dictionaries: Record<AppLanguage, Dictionary>` export
// is kept as `dictionaries` but now means "dictionaries loaded so far"
// (always contains `en`). Tests that need every locale import the locale
// modules directly.

import type { AppLanguage } from './languages';
import { en } from './locales/en';
import type { Dictionary, TranslationKey } from './types';

export { en };
export type { Dictionary, TranslationKey } from './types';

const registry: Partial<Record<AppLanguage, Dictionary>> = {
  en: en as Dictionary,
};
const inflight = new Map<AppLanguage, Promise<Dictionary>>();

/** Dictionaries loaded so far in this session (always includes `en`). */
export const dictionaries: Partial<Record<AppLanguage, Dictionary>> = registry;

export function isDictionaryLoaded(language: AppLanguage): boolean {
  return Boolean(registry[language]);
}

async function importDictionary(language: AppLanguage): Promise<Dictionary> {
  switch (language) {
    case 'hi':
      return (await import('./locales/hi')).hi;
    case 'kn':
      return (await import('./locales/kn')).kn;
    case 'ta':
      return (await import('./locales/ta')).ta;
    case 'te':
      return (await import('./locales/te')).te;
    case 'ml':
      return (await import('./locales/ml')).ml;
    default:
      return en as Dictionary;
  }
}

/**
 * Load (once) and register a locale dictionary. Concurrent calls share one
 * fetch; repeat calls return the cached dictionary. A failed chunk load
 * (offline first visit) rejects and clears the inflight entry so a later
 * retry can succeed; callers should treat failure as "stay on English".
 */
export async function loadDictionary(language: AppLanguage): Promise<Dictionary> {
  const loaded = registry[language];
  if (loaded) return loaded;
  const pending = inflight.get(language);
  if (pending) return pending;
  const promise = importDictionary(language)
    .then((dict) => {
      registry[language] = dict;
      inflight.delete(language);
      return dict;
    })
    .catch((err: unknown) => {
      inflight.delete(language);
      throw err;
    });
  inflight.set(language, promise);
  return promise;
}

export function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] !== undefined ? String(vars[key]) : `{${key}}`
  );
}

export function translate(
  language: AppLanguage,
  key: TranslationKey,
  vars?: Record<string, string | number>
): string {
  const fallback = en as Dictionary;
  const dict = registry[language] || fallback;
  const template = dict[key] || fallback[key] || key;
  return interpolate(template, vars);
}

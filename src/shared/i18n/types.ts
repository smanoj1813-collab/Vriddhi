// src/shared/i18n/types.ts
// Shared i18n types. Kept apart from the dictionaries so locale modules can
// type themselves against Dictionary without a circular runtime import:
// every locale imports ONLY this type file; the registry imports the locales.

import type { en } from './locales/en';

export type TranslationKey = keyof typeof en;
export type Dictionary = Record<TranslationKey, string>;

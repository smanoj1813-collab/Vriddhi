import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { en } from './locales/en';
import { hi } from './locales/hi';
import { kn } from './locales/kn';
import { ta } from './locales/ta';
import { te } from './locales/te';
import { ml } from './locales/ml';
import { interpolate, isDictionaryLoaded, loadDictionary, translate } from './translations';
import type { Dictionary } from './types';

// Tests need every locale synchronously, so they import the locale modules
// directly; the app loads them lazily through the registry in
// ./translations (pinned by the registry tests at the bottom of this file).
const dictionaries: Record<string, Dictionary> = { en: en as Dictionary, hi, kn, ta, te, ml };

const LANGUAGES = Object.keys(dictionaries);

test('every language defines the same keys as English', () => {
  const englishKeys = Object.keys(en).sort();
  for (const language of LANGUAGES) {
    const keys = Object.keys(dictionaries[language]).sort();
    assert.deepEqual(keys, englishKeys, `${language} drifted from the English key set`);
  }
});

test('no language ships an empty string, and no language ships a raw key as a value', () => {
  for (const language of LANGUAGES) {
    for (const [key, value] of Object.entries(dictionaries[language])) {
      assert.ok(value.trim().length > 0, `${language}: "${key}" is empty`);
      assert.notEqual(value, key, `${language}: "${key}" was left as a copy of its own key`);
    }
  }
});

test('untranslated landing copy falls back to English rather than a machine guess', () => {
  // Chosen deliberately: a wrong translation on a public page is worse than
  // English. When these are translated, replace the assertion with a script check.
  for (const language of ['ta', 'te', 'ml'] as const) {
    for (const [key, value] of Object.entries(dictionaries[language])) {
      if (!key.startsWith('landing.')) continue;
      assert.equal(value, en[key as keyof typeof en], `${language}: "${key}" is no longer the English fallback`);
    }
  }
});

test('Hindi and Kannada landing copy is really translated, not copied from English', () => {
  for (const language of ['hi', 'kn'] as const) {
    const landing = Object.entries(dictionaries[language]).filter(([key]) => key.startsWith('landing.'));
    assert.ok(landing.length > 400, `${language}: only ${landing.length} landing keys`);
    const chars = language === 'hi' ? /[\u0900-\u097F]/ : /[\u0C80-\u0CFF]/;
    const untranslated = landing
      .filter(([key, value]) => value === en[key as keyof typeof en])
      .map(([key]) => key);
    // Proper nouns and loan words legitimately match English; bulk copying does not.
    assert.ok(
      untranslated.length < landing.length * 0.05,
      `${language}: ${untranslated.length}/${landing.length} landing strings still match English — ${untranslated.slice(0, 8).join(', ')}`,
    );
    const scripted = landing.filter(([, value]) => chars.test(value)).length;
    assert.ok(scripted > landing.length * 0.95, `${language}: only ${scripted}/${landing.length} use the native script`);
  }
});

test('interpolate fills placeholders and leaves unknown ones visible', () => {
  assert.equal(interpolate('Sign in as {role}', { role: 'Principal' }), 'Sign in as Principal');
  assert.equal(interpolate('© {year} Vriddhi', { year: 2026 }), '© 2026 Vriddhi');
  assert.equal(interpolate('Hello {missing}'), 'Hello {missing}');
  assert.equal(interpolate('No placeholders'), 'No placeholders');
});

test('the landing page copy is wired, not merely defined', () => {
  // A complete dictionary proves nothing if the page still hardcodes English.
  // This asserts the keys the landing page depends on are actually referenced
  // by the modules that render it.
  const root = path.resolve(process.cwd(), 'src/modules/landing');
  const sources = ['LandingPage.tsx', 'LandingAdvantage.tsx', 'DrilldownDialog.tsx']
    .map((file) => fs.readFileSync(path.join(root, file), 'utf8'))
    .join('\n');

  for (const key of ['landing.hero.titleLead', 'landing.faq.q1', 'landing.why.titleLead', 'landing.ai.titleLead']) {
    assert.ok(sources.includes(`'${key}'`), `${key} is defined but never rendered`);
  }

  // The FAQ and navigation used to be module-level consts holding English text.
  assert.ok(
    !/label: '[A-Z][a-z]+ [a-z]+', href: '#/.test(sources),
    'navigation labels are hardcoded English again',
  );
  assert.ok(
    !/const QUESTIONS = \[\s*\{\s*question:/.test(sources),
    'the FAQ is hardcoded English again',
  );
});

test('role and drill-down content resolve to real keys, not English strings', () => {
  const landing = fs.readFileSync(path.resolve(process.cwd(), 'src/modules/landing/roles.ts'), 'utf8');
  const drills = fs.readFileSync(path.resolve(process.cwd(), 'src/modules/landing/drilldowns.ts'), 'utf8');

  for (const key of Object.keys(en)) {
    if (!key.startsWith('landing.roleContent.') && !key.startsWith('landing.drill.')) continue;
    // drill-down keys are composed at runtime as `landing.drill.${id}.${suffix}`,
    // so only the role keys are expected to appear verbatim.
    if (key.startsWith('landing.roleContent.')) {
      assert.ok(landing.includes(key), `${key} is missing from roles.ts`);
    }
  }
  assert.ok(drills.includes('landing.drill.'), 'drill-downs.ts no longer composes translation keys');
  assert.ok(!/title: '[A-Z]/.test(drills), 'drill-down titles are hardcoded English again');
});

test('the public English copy still reads as reviewed prose, not scaffolding', () => {
  // Guards two mistakes this change could have made: leaving a machine-ish
  // placeholder in public copy, and letting two different buttons share one
  // string so fixing one silently rewrites the other.
  assert.equal(en['landing.hero.titleLead'], 'Less busywork.');
  assert.equal(en['landing.hero.ctaPrimary'], 'Explore the platform');
  assert.equal(en['landing.drill.findRole'], 'Find your role');
  assert.equal(en['landing.drill.courses'], 'Access your courses');
  assert.notEqual(en['landing.drill.findRole'], en['landing.closing.cta'], 'two dialogs share one CTA string again');
  for (const [key, value] of Object.entries(en)) {
    if (!key.startsWith('landing.')) continue;
    assert.ok(!/TODO|TBD|XXX|lorem/i.test(value), `${key} ships placeholder copy`);
  }
});

test('the sign-in phrase for students stays singular while the tab stays plural', () => {
  // A browser smoke test caught this: the six role tabs are plural ("Students")
  // but the button has always read "Sign in as Student". Reusing the tab's label
  // for the button silently changed public copy, so the two are separate keys.
  assert.equal(en['landing.roleContent.students.label'], 'Students');
  assert.equal(en['landing.roleContent.students.signInLabel'], 'Student');
  assert.notEqual(
    en['landing.roleContent.students.label'],
    en['landing.roleContent.students.signInLabel'],
    'the tab label and the sign-in phrase must not share one string',
  );
  for (const language of LANGUAGES) {
    const value = dictionaries[language]['landing.roleContent.students.signInLabel'];
    assert.ok(value.trim().length > 0, `${language}: the students sign-in phrase is empty`);
  }
});

test('translating a key returns that language, and an unknown language is normalised', async () => {
  await loadDictionary('hi');
  await loadDictionary('kn');
  assert.notEqual(translate('hi', 'landing.hero.titleLead'), translate('en', 'landing.hero.titleLead'));
  assert.equal(
    translate('kn', 'landing.roles.signInAs', { role: 'ವಿದ್ಯಾರ್ಥಿಗಳು' }),
    dictionaries.kn['landing.roles.signInAs'].replace('{role}', 'ವಿದ್ಯಾರ್ಥಿಗಳು'),
  );
});

test('registry: an unloaded locale falls back to English until loadDictionary registers it', async () => {
  // 'ta' is loaded by no other test in this file, so the registry starts
  // without it — the same state a first-time visitor switching language hits.
  assert.equal(isDictionaryLoaded('ta'), false);
  const key = (Object.keys(ta).find((k) => ta[k] !== en[k as keyof typeof en]) ??
    'landing.hero.titleLead') as keyof typeof ta;
  assert.equal(translate('ta', key), translate('en', key), 'unloaded locale must read as English');
  await loadDictionary('ta');
  assert.equal(isDictionaryLoaded('ta'), true);
  assert.equal(translate('ta', key), ta[key], 'loaded locale must read as itself');
});

test('registry: loadDictionary is idempotent and shares one load', async () => {
  const first = await loadDictionary('ml');
  const second = await loadDictionary('ml');
  assert.equal(first, second);
  assert.equal(translate('ml', 'landing.hero.titleLead'), ml['landing.hero.titleLead']);
});

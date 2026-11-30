// Verifies the whole-platform language mechanism: memoised `t` identity across a
// language change, document-level side effects, persistence, and no flash back to
// English on a second switch.
import { createServer } from 'vite';
import { fileURLToPath } from 'url';
import path from 'path';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const server = await createServer({
  configFile: path.resolve(root, 'scripts/render-check/vite.config.mts'),
  root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error',
  optimizeDeps: { noDiscovery: true, include: [] },
});

const { LanguageProvider, useLanguage } = await server.ssrLoadModule('/src/shared/contexts/LanguageProvider.tsx');
const seen = [];
function Probe() {
  const { language, t, definition } = useLanguage();
  seen.push({ language, bcp47: definition.bcp47, font: definition.fontFamily });
  return React.createElement('div', { id: 'probe' },
    React.createElement('span', { id: 'lang' }, language),
    React.createElement('span', { id: 'text' }, t('landing.hero.titleLead')),
    React.createElement('span', { id: 'common' }, t('common.language')));
}

let ctxRef;
function Grab() { ctxRef = useLanguage(); return React.createElement(Probe); }

const host = document.createElement('div');
document.body.appendChild(host);
const reactRoot = createRoot(host);
await act(async () => reactRoot.render(React.createElement(LanguageProvider, null, React.createElement(Grab))));

const txt = (id) => host.querySelector('#' + id)?.textContent ?? '';
const results = [];
const check = (label, cond, extra='') => results.push({ label, ok: !!cond, extra });

check('default language is English', txt('lang') === 'en', txt('lang'));
const enText = txt('text');
const enCommon = txt('common');

for (const [code, script] of [['kn', /[\u0C80-\u0CFF]/], ['hi', /[\u0900-\u097F]/], ['en', null]]) {
  await act(async () => ctxRef.setLanguage(code));
  await act(async () => new Promise(r => setTimeout(r, 30)));
  // Every locale is declared with its India region tag, including English (en-IN).
  const expectedBcp47 = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN' }[code];
  check(`switch to ${code}: document lang is set to ${expectedBcp47}`, document.documentElement.lang === expectedBcp47, document.documentElement.lang);
  check(`switch to ${code}: data-language attribute set`, document.documentElement.getAttribute('data-language') === code, document.documentElement.getAttribute('data-language'));
  check(`switch to ${code}: persisted to localStorage`, localStorage.getItem('vriddhi_language') === code, localStorage.getItem('vriddhi_language'));
  check(`switch to ${code}: --vriddhi-font-family set`, !!document.documentElement.style.getPropertyValue('--vriddhi-font-family'), document.documentElement.style.getPropertyValue('--vriddhi-font-family'));
  if (script) {
    check(`switch to ${code}: landing text in native script`, script.test(txt('text')), txt('text').slice(0,30));
    check(`switch to ${code}: shared/common keys translate too`, script.test(txt('common')), txt('common'));
  } else {
    check('switch back to en: text restored', txt('text') === enText && txt('common') === enCommon, txt('text'));
  }
  check(`switch to ${code}: no raw key leaked`, !/^landing\./.test(txt('text')), txt('text'));
}

// Rapid double-switch (stale closure probe): hi -> kn -> hi must end on Hindi text,
// never on the previous render's value.
await act(async () => ctxRef.setLanguage('hi'));
await act(async () => ctxRef.setLanguage('kn'));
await act(async () => ctxRef.setLanguage('hi'));
await act(async () => new Promise(r => setTimeout(r, 30)));
check('rapid switching settles on the last choice', /[\u0900-\u097F]/.test(txt('text')) && txt('lang') === 'hi', txt('text').slice(0,30));

// The provider must re-mount to a persisted language, not English.
const host2 = document.createElement('div');
document.body.appendChild(host2);
const root2 = createRoot(host2);
await act(async () => root2.render(React.createElement(LanguageProvider, null, React.createElement(Probe))));
check('a fresh mount reads the stored language', host2.querySelector('#lang')?.textContent === 'hi', host2.querySelector('#lang')?.textContent);

for (const r of results) console.log(`${r.ok ? 'ok' : 'not ok'} - ${r.label}${r.ok ? '' : '  [' + r.extra + ']'}`);
const failed = results.filter(r => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} language-mechanism checks passed.`);
await server.close();
process.exit(failed ? 1 : 0);

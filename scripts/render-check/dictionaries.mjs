// scripts/render-check/dictionaries.mjs
//
// Full synchronous dictionary map for render checks. The app loads non-English
// locales lazily through the registry in src/shared/i18n/translations.ts, so
// its `dictionaries` export only holds locales loaded so far — checks that
// need EXPECTED values for every language assemble the complete map from the
// locale modules instead. (The app-side lazy behaviour itself is pinned by
// i18n-mechanism.mjs and translations.test.ts.)
export async function loadAllDictionaries(server) {
  const load = async (code) => {
    const mod = await server.ssrLoadModule(`/src/shared/i18n/locales/${code}.ts`);
    return mod[code];
  };
  const [en, hi, kn, ta, te, ml] = await Promise.all(['en', 'hi', 'kn', 'ta', 'te', 'ml'].map(load));
  return { en, hi, kn, ta, te, ml };
}

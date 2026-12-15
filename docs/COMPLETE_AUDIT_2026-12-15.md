# Vriddhi — Complete Repository Audit, 15 Dec 2026

**Branch:** `arena/841e4c41-vriddhi`  
**Base:** `824265c9445e08db8f777e75f709346252a3f6c5`  
**Scope:** frontend, Cloud Functions, authentication/authorization, Firestore/Storage/Realtime Database rules, build and deployment config, CI, dependency advisories, tests, bundle output, tracked secret-like files, and repository hygiene.  
**Approach:** reproducible builds, unit/render/course checks, lint, dead-code and content validation, npm advisory queries, static review of the rules and deployment policy. No production deployment or live Firebase project access was performed.

> **Overall: materially improved; still needs runtime verification.** Product code typechecks and the deterministic tests are strong, and the audited rules consistently use verified token claims and end in deny-all. During follow-up, the dependency lockfiles were updated without `--force`, removing all critical/high advisories from the current npm snapshot; the blocking CI audit gates now pass. The full CSP was promoted to an enforced policy and given a regression test. The initial browser payload remains heavy, and security rules and real-browser behavior could not be executed in this environment (no Java emulator runtime and no Playwright browser binary).

## Executive scorecard

| Area | Result |
|---|---|
| Frontend TypeScript + production build | ✅ succeeds |
| Functions TypeScript build | ✅ succeeds |
| Frontend unit tests | ✅ **948/948**, 153 suites |
| Functions unit tests | ✅ **1,848/1,848**, 382 suites |
| Render checks | ✅ all scripts passed on the serial rerun; main page harness **391/391**, course visuals **586/586** |
| Course-pack validation | ✅ 4/4 packs valid |
| Dead-code check | ✅ 680/691 source files reachable, one documented unrouted file |
| Functions lint | ⚠️ 0 errors, **26 warnings** |
| E2E test typing | ✅ succeeds |
| Playwright browser tests | ⚠️ not executable here; browser executable absent (all attempted cases fail before app assertions) |
| Firestore / Storage / RTDB emulator tests | ⚠️ not executable here; Java is unavailable |
| npm advisory snapshot after remediation | ⚠️ frontend: 4 moderate (0 production); Functions: 28 moderate (8 production); **0 high/critical** |
| CI dependency gates | ✅ root and Functions `--audit-level=high` checks pass; moderate findings remain for review |
| Secrets scan | ✅ no committed private key or obvious credential found by targeted search; `.env.production` contains only an API base URL |
| Deployment security headers | ✅ full source policy is now enforced; CSP regression test added (browser-level compatibility remains unverified) |
| Initial browser JS | ⚠️ ~544 KiB gzip across entry and modulepreloads, before CSS, fonts, and route data |

## Findings — prioritized

### P0 — Dependency audit gates: remediated for high/critical severity

**Initial evidence:** the audit found high/critical advisories in both dependency trees, which meant the workflow's `npm audit --audit-level=high` steps failed. Follow-up remediation used regular `npm audit fix` updates plus a narrowly scoped Functions `tar` override; no blanket `--force` was used.

**Changes made:** updated the lockfiles to patched React Router 7.18.7, DOMPurify 3.5.1, `cross-spawn` 7.1.2, `websocket-driver` 0.8.3, `protobufjs` 7.6.6 and Terser 5.51.4. Firebase CLI moved to 15.40.0. Functions globally overrides `tar` to 8.1.8 (supported by the repo's Node 22 runtime/CI) so both Firebase CLI and its nested `node-gyp` tree use the patched tar release. `npm ci` succeeds from both updated lockfiles.

**Current npm snapshot:** frontend has 4 moderate findings (all in the PWA/Workbox tooling tree) and zero production advisories. Functions has 28 moderate findings overall, 8 in the production tree, and zero high/critical. Advisory data changes over time. Remaining production moderates are in Firebase Admin / Google Cloud request/UUID dependencies; the tooling moderates include Firebase CLI, ESLint and PWA-related dependency chains. They remain visible for planned compatibility updates rather than being force-upgraded across majors.

**Verification:** the frontend audit and Functions runtime-only plus full audit commands all pass at `--audit-level=high`; frontend and Functions builds pass; frontend unit tests pass 948/948; Functions unit tests pass 1,848/1,848; and `firebase --version` / `firebase --help` work with the tar override.

### P1 — CSP enforcement: implemented; browser compatibility still needs confirmation

**Initial evidence:** the full policy was only `Content-Security-Policy-Report-Only`, while the enforced header only declared `base-uri`, `object-src`, `frame-ancestors` and `form-action`.

**Changes made:** promoted the existing Firebase/Google-aware policy to the enforced `Content-Security-Policy` in `firebase.json`. The enforced policy explicitly sets default, script, style, font, image, connection, frame, worker, manifest, object, base URI, form-action and frame-ancestor sources. It does not allow `unsafe-eval`; inline script/style allowances remain in place for compatibility and should be reduced only after runtime testing. Added `scripts/firebase-security-config.test.mjs` to assert the key directives, required Firebase connections and anti-sniffing/frame headers, and wired it into CI as `npm run test:security-config`.

**Verification/limitation:** the new configuration test passes 2/2 and the frontend build passes. Playwright could not launch locally because the browser binary is absent, so a successful browser run and review of Firebase Auth / reCAPTCHA / storage / Fonts behavior under this policy remain required before deployment.

### P1 — High initial JavaScript transfer for a mobile-first product

**Evidence:** the built entry chunk is 1,135,502 bytes (303,993 gzip). `index.html` also module-preloads React core (~58,973 gzip), MUI core (~137,851), Firebase Auth (~31,739), and MUI icons (~9,810). Together this is about **544 KiB gzip** of JavaScript requested at startup, before CSS/fonts and data. Build warnings also identify chunks above 500 kB minified, including course catalog, Firebase data, PDF and spreadsheet chunks. The route/page chunks are otherwise split, which limits some later downloads.

**Recommendation:** profile a cold-load on a constrained connection, then split the public/auth shell from authenticated modules, defer chart/PDF/XLSX/catalog features until needed, and review which dependencies are eagerly imported by `main.tsx` and route setup. Use measured budgets (initial JS, LCP, and post-login route cost) rather than raising Vite's warning threshold.

**Acceptance:** publish before/after cold-load metrics and an initial-transfer budget that CI can enforce.

### P1 — Security rules were not executable in this audit environment

**Evidence:** `npm run test:rules` exits before tests because Firebase Emulator Suite cannot spawn Java (`Could not spawn java -version`). The source rules have a recursive deny-all default and claim-based authorization; manual inspection of the legacy per-college paths confirms tenant claim comparisons on the reviewed paths, and the DB root rules deny read/write. These are positive static findings, **not** a replacement for emulator execution.

**Risk:** regressions in rule syntax/evaluation cost, query authorization, or Storage/RTDB behavior cannot be ruled out by the successful TypeScript or unit suites. CI does set up Java and has a blocking full rules step, but this audit did not retrieve a current CI run/check result.

**Recommendation:** run `npm run test:rules` in a Java-enabled CI job and review its full result, especially cross-college denial, collection `list`, student ownership, role/claim absence, inactive/suspended accounts, Storage size/type constraints, and the rules expression budget. Confirm deployed rules/indexes match the checked-in versions.

### P1 — Real-browser verification was blocked locally

**Evidence:** `npm run typecheck:e2e` passes. Playwright attempts fail before page assertions because the Chromium headless-shell executable is absent. The 8 targeted desktop smoke cases fail with the same launcher error; the full run likewise fails before exercising browser behavior. This is an environment limitation, not evidence of an application regression.

**Recommendation:** obtain a current CI run for the Chromium job (which installs its browser), inspect all browser results, and retain its traces/screenshots if the CI run is red. Do not count the local launcher errors as product failures or as a pass.

### P2 — Build warnings need clean-up and deterministic interpretation

**Evidence:** frontend production build succeeds but reports (1) `src/Firebase/config.ts` is both statically and dynamically imported, so dynamic imports do not split it into another chunk; (2) multiple minified chunks exceed Vite's 500 kB advisory; and (3) Workbox's `workbox-*.js` glob did not match a file in `dist` during one phase, while the PWA plugin subsequently generated `workbox-95caf426.js` and `sw.js` successfully. The output therefore looks like a likely plugin-order/glob warning rather than a failed PWA build, but should be validated.

**Recommendation:** inspect the generated precache manifest and test an installed PWA update/offline boot; remove the mixed static/dynamic import pattern where it is accidental; and align Workbox glob settings to the actual build output.

### P2 — Lint is not clean

**Evidence:** `npm --prefix functions run lint` exits 0 with 26 `no-unused-vars` warnings across `functions/src/index.ts`, `questionImport.ts`, `riskService.ts`, and several routes. There is no root lint script in `package.json`.

**Recommendation:** remove or underscore intentional unused values and add a frontend lint/type-aware static analysis step if the project wants lint coverage beyond the strict TypeScript build.

### P2 — Some workflow guidance is stale or underspecified

- The CI workflow's opening comment says it “only BUILDS the code,” although it also runs unit/render/course/browser checks and npm audits.
- `npm ci` does not execute install scripts in this audit because Puppeteer downloads are not required to compile. The Functions workflow explicitly sets `PUPPETEER_SKIP_DOWNLOAD`; local setup instructions should likewise state the expected Chromium/Puppeteer setup when runtime PDF rendering is needed.
- The first combined render run hit a 60-second Vite SSR module-fetch timeout while build/test tasks were competing for resources. The main harness passed 391/391 standalone, and the full serial render chain passed afterward. Keep render jobs resource-isolated or document serial execution; the initial timeout was not reproducible under isolated execution.

## Positive findings and controls observed

- Frontend and Functions TypeScript builds both complete successfully.
- Frontend suite: 948 tests, zero failures; Functions suite: 1,848 tests, zero failures.
- Page-focused render checks passed on a serial run; course visual suite passed 586/586, and all four course packs validate.
- Dead-code check reports 680 reachable files out of 691 under `src`, with one intentionally unrouted file recorded in the allowlist.
- Firestore rules use custom claims as the authorization source, not writable profile fields, and end with a recursive deny-all. Storage repeats the claims-only pattern and explicit per-path limits. RTDB rules deny reads and writes at the root.
- Functions auth middleware verifies Firebase ID tokens with Admin SDK. Role and college authorization inputs are derived from verified claims; profile reads are used for presentation data only. `resolveCollegeId` and `assertCollegeAccess` explicitly distinguish employees and superadmins.
- The scan found no service-account/private-key file and no obvious committed credential. `.env.production` currently contains only `VITE_API_BASE_URL`; public Firebase identifiers in frontend configuration are not secrets by themselves. This targeted text scan is not a credential-history audit.
- Firebase project target is pinned in `.firebaserc`; Hosting includes `nosniff`, a restrictive referrer policy, frame restrictions, and immutable caching for hashed assets. Service worker and HTML have no-cache directives.

## Validation log

Commands run from the checkout:

```text
npm ci                                           PASS (750 packages; 4 moderate findings)
PUPPETEER_SKIP_DOWNLOAD=true npm ci (functions)  PASS (915 packages; 28 moderate findings)
npm run test:security-config                     PASS (2 checks)
npm audit --audit-level=high                     PASS (frontend; 0 high/critical)
npm audit --omit=dev --audit-level=high          PASS (frontend production; 0 advisories)
npm --prefix functions audit --omit=dev --audit-level=high PASS (0 high/critical)
npm --prefix functions audit --audit-level=high  PASS (0 high/critical)
npm run build                                    PASS (tsc + Vite production build)
npm --prefix functions run build                PASS
npm run test:unit                                PASS (948 tests)
npm --prefix functions run test:unit             PASS (1,848 tests)
npm --prefix functions exec -- firebase --version / --help PASS (CLI + tar override)
node --import ./scripts/render-check/domsetup.mjs scripts/render-check/run.mjs
                                                 PASS (391/391, isolated rerun)
serial render suites incl. student/role/auth/... PASS
npm run test:render:courses                      PASS (586/586)
npm run check:dead-code                          PASS (680 reachable / 691)
npm run validate:courses                         PASS (4/4)
npm --prefix functions run lint                  PASS with 26 warnings, 0 errors
npm run typecheck:e2e                             PASS
npm run test:e2e                                  BLOCKED: Playwright browser binary absent
npm --prefix functions run test:rules             BLOCKED: Java unavailable
npm audit                                        FAIL at high/critical threshold (frontend)
npm --prefix functions audit                     FAIL at high/critical threshold (Functions)
```

The dependency results are point-in-time npm advisory data. The rules findings are based on static review only unless emulator execution succeeds elsewhere. No live endpoint, production database, production Auth tenant, or deployed HTTP security header was tested.

## Suggested action order

1. **Verify security rules:** run the full Firestore/Storage/RTDB emulator suite on Java-enabled CI and inspect the current check results.
2. **Verify enforced CSP in a browser:** obtain a successful Chromium E2E run and check Firebase Auth, reCAPTCHA, Storage, fonts and Functions under the new header before deploying it.
3. **Reduce first-load cost:** profile mobile cold-start and split the current ~544 KiB gzip startup JS.
4. **Triage remaining moderate advisories:** prioritize the 8 production-only Functions findings and keep compatibility-sensitive updates deliberate.
5. **Polish reliability signals:** clean lint warnings, resolve build warnings, and update CI/setup comments.

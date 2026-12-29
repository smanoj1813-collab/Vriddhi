// functions/src/corsPolicy.ts
// The one CORS policy for both Express apps (api + pdf).
//
// WHY NOT REFLECT EVERY ORIGIN
// `origin: true, credentials: true` echoes any caller's Origin back with
// `Access-Control-Allow-Credentials: true`, which makes the response
// readable cross-origin from literally any website. The APIs are bearer-token
// protected, so a stranger site cannot spend a victim's token it does not
// have — but reflection still lets any site probe the API surface with a
// stolen or leaked token, ride a logged-in dev machine, and defeats the
// browser's same-origin boundary as a defence-in-depth layer. The web app
// only ever runs on its Firebase Hosting origins, so allow exactly those
// (plus `CORS_ALLOWED_ORIGINS` for a future custom domain, and localhost
// OUTSIDE deployed runtimes for the emulator / local dev loop).
//
// Requests with no Origin header (curl, server-to-server) are not browser
// requests at all: CORS does not apply to them and authentication still
// gates every route, so they pass through.

import type { CorsOptions } from 'cors'

const PRODUCTION_ORIGINS = new Set([
  'https://vriddhi-academic.web.app',
  'https://vriddhi-academic.firebaseapp.com',
  // Future-proofing: a custom domain can be allowlisted by configuration
  // (comma-separated) without a code change or a redeploy of logic.
  ...(process.env.CORS_ALLOWED_ORIGINS || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean),
])

/**
 * Deployed gen2 functions run on Cloud Run, which always sets `K_SERVICE`.
 * Its absence means the emulator or a local `npm` process, where a
 * localhost dev origin (Vite) is legitimate.
 */
function isDeployedRuntime(): boolean {
  return Boolean(process.env.K_SERVICE)
}

export function isAllowedOrigin(origin: string | undefined | null): boolean {
  if (!origin) return true
  if (PRODUCTION_ORIGINS.has(origin)) return true
  if (isDeployedRuntime()) return false
  try {
    const url = new URL(origin)
    return (
      url.protocol === 'http:' &&
      (url.hostname === 'localhost' || url.hostname === '127.0.0.1')
    )
  } catch {
    return false
  }
}

export const corsPolicyOptions: CorsOptions = {
  origin(origin, callback) {
    callback(null, isAllowedOrigin(origin))
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-College-Id'],
}

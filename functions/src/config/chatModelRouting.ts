// functions/src/config/chatModelRouting.ts
//
// WHICH MODEL ANSWERS WHICH ROLE — decision R1.
//
// The chatbot originally tried Gemini and only fell back to OpenAI when Gemini
// threw. That is a *failure* fallback, not a *routing* decision: it treated
// `gpt-4o-mini` as a spare tyre. In practice the two providers differ by ~10x
// in price per token, and the users differ just as much in volume and stakes:
//
//   students  — by far the highest headcount and the highest message volume,
//               asking study questions. Volume is the cost; a cheap model
//               answering a definition question is fine.
//   staff     — a few dozen per college, asking about fee reconciliation,
//               accreditation, cohort analytics and exam operations. Volume is
//               negligible, but a wrong answer is acted on.
//
// So the routing follows the asymmetry: CHEAP FIRST for students, PREMIUM FIRST
// for staff, and both keep the other provider as a fallback so a provider outage
// never takes the assistant down.
//
// Operator knobs (no code change):
//   AI_CHAT_PREMIUM_ROLES   — comma-separated roles that get the premium model
//                             (default: superadmin,admin,principal,hod,faculty,
//                             mentor,accounts,operations)
//   AI_CHAT_STUDENT_PROVIDER / AI_CHAT_STAFF_PROVIDER
//                           — force `gemini` or `openai` first for that class,
//                             overriding the table below.
//
// Anything unrecognised falls back to the STUDENT route: unknown roles are not
// a reason to spend premium tokens, and the cheapest safe default is the one to
// be wrong on.

import { type AiTier } from './aiModels'

/** Model id used when the OpenAI provider answers. One literal, one place. */
export const OPENAI_CHAT_MODEL = 'gpt-4o-mini'

/** The two classes of caller the router distinguishes. */
export type ChatAudience = 'student' | 'staff'

/**
 * Providers the chatbot can use. `deepseek` is not a routing *choice* (the
 * routing table only ever names gemini/openai); it is reported here because the
 * OpenAI-compatible branch prefers a configured DeepSeek key over OpenAI — it is
 * cheaper — and the answer still has to be attributed honestly to `answeredBy`.
 */
export type ChatProvider = 'gemini' | 'openai' | 'deepseek'

/** Providers a route may name as primary/fallback (DeepSeek is auto-preferred). */
export type RoutingProvider = 'gemini' | 'openai'

export interface ChatRoute {
  audience: ChatAudience
  /** First provider tried. */
  primary: RoutingProvider
  /** Tried when `primary` is unconfigured or fails. */
  fallback: RoutingProvider
  /**
   * Gemini tier for the primary attempt. Chat is a `fast`-tier workload for
   * students; staff get `quality` because their questions reference real
   * financial and academic records.
   */
  geminiTier: AiTier
  /** Why this route — logged with each answer so cost reviews can see it. */
  reason: string
}

/**
 * Roles that get the premium route. Mirrors CHAT_QUOTA_EXEMPT_ROLES in
 * `aiChatQuota.ts` on purpose: the roles whose chat is "a work tool" are the
 * same roles whose answers are acted on, so the two lists should move together.
 */
export const DEFAULT_PREMIUM_ROLES = [
  'superadmin',
  'admin',
  'principal',
  'hod',
  'faculty',
  'mentor',
  'accounts',
  'operations',
]

function parseList(raw: string | undefined | null): string[] {
  return String(raw ?? '')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean)
}

/** Roles configured as premium, from the environment or the default list. */
export function premiumRoles(env: NodeJS.ProcessEnv = process.env): string[] {
  const configured = parseList(env.AI_CHAT_PREMIUM_ROLES)
  // An explicit empty string is a valid instruction: "everyone is a student
  // route". Only a *missing* variable falls back to the default list.
  if (env.AI_CHAT_PREMIUM_ROLES !== undefined && configured.length === 0) return []
  return configured.length > 0 ? configured : [...DEFAULT_PREMIUM_ROLES]
}

/** Which class of caller this role belongs to. */
export function chatAudience(role: string | undefined, env: NodeJS.ProcessEnv = process.env): ChatAudience {
  const normalised = String(role ?? '').trim().toLowerCase()
  if (!normalised) return 'student'
  return premiumRoles(env).includes(normalised) ? 'staff' : 'student'
}

function readProviderOverride(name: string, env: NodeJS.ProcessEnv): RoutingProvider | null {
  const value = String(env[name] ?? '').trim().toLowerCase()
  if (value === 'gemini' || value === 'openai') return value
  // A typo must not silently reroute spend; ignore it and use the table.
  return null
}

/**
 * The route for one caller. Pure apart from `env`, so the tests can pin every
 * branch without a provider or a network.
 */
export function routeChatForRole(role: string | undefined, env: NodeJS.ProcessEnv = process.env): ChatRoute {
  const audience = chatAudience(role, env)

  if (audience === 'staff') {
    const override = readProviderOverride('AI_CHAT_STAFF_PROVIDER', env)
    return {
      audience,
      primary: override ?? 'gemini',
      fallback: (override ?? 'gemini') === 'gemini' ? 'openai' : 'gemini',
      geminiTier: 'quality',
      reason: override
        ? `staff role, provider forced by AI_CHAT_STAFF_PROVIDER=${override}`
        : 'staff role: premium Gemini tier, OpenAI as backup',
    }
  }

  const override = readProviderOverride('AI_CHAT_STUDENT_PROVIDER', env)
  return {
    audience,
    primary: override ?? 'gemini',
    fallback: (override ?? 'gemini') === 'gemini' ? 'openai' : 'gemini',
    geminiTier: 'fast',
    reason: override
      ? `student role, provider forced by AI_CHAT_STUDENT_PROVIDER=${override}`
      : 'student role: cheapest Gemini tier, OpenAI as backup',
  }
}

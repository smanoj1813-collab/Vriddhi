// src/shared/services/chatAnswerSource.ts
//
// Attribution for AI chat answers: WHICH model produced a reply, read from the
// server's `answeredBy` block.
//
// Deliberately import-free, like `chatResponseRules.ts` and for the same reason:
// `aiChatService.ts` imports the Firebase config module, which reads
// `import.meta.env` at module scope. Anything living in the service can only be
// tested by constructing an entire Firebase environment. Pure logic lives here
// and is unit-tested directly.

/** `deepseek` is reported but never chosen by the routing table — see chatModelRouting.ts. */
export type AIChatProvider = 'gemini' | 'openai' | 'deepseek';

export interface AIChatAnsweredBy {
  provider: AIChatProvider | null;
  model: string | null;
}

/** Which class of caller the server routed this answer for. */
export type AIChatAudience = 'student' | 'staff';

const KNOWN_PROVIDERS: readonly string[] = ['gemini', 'openai', 'deepseek'];

/**
 * Reads the server's `answeredBy` block defensively: an older deployed bundle
 * does not send it, and a malformed block must never break the reply.
 *
 * Returns `undefined` when there is nothing useful to show, so the UI can hide
 * the badge entirely rather than render "answered by unknown".
 */
export function readAnsweredBy(raw: unknown): AIChatAnsweredBy | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const candidate = raw as { provider?: unknown; model?: unknown };
  const provider =
    typeof candidate.provider === 'string' && KNOWN_PROVIDERS.includes(candidate.provider)
      ? (candidate.provider as AIChatProvider)
      : null;
  const model = typeof candidate.model === 'string' && candidate.model.trim() ? candidate.model.trim() : null;
  if (!provider && !model) return undefined;
  return { provider, model };
}

/** Reads the routing class, ignoring anything unrecognised. */
export function readAudience(raw: unknown): AIChatAudience | undefined {
  return raw === 'staff' ? 'staff' : raw === 'student' ? 'student' : undefined;
}

/** Short provider name for the badge. `null` provider reads as unknown, not as a model. */
export function providerLabel(answeredBy: AIChatAnsweredBy | undefined, audience?: AIChatAudience): string {
  if (!answeredBy?.provider) return audience === 'staff' ? 'Staff AI' : 'Vriddhi AI';
  const name =
    answeredBy.provider === 'gemini' ? 'Gemini' : answeredBy.provider === 'openai' ? 'GPT' : 'DeepSeek';
  return audience === 'staff' ? `${name} · staff` : name;
}

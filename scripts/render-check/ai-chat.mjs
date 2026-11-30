// scripts/render-check/ai-chat.mjs
//
// The AI chat widget: attribution, degraded mode, and the quota wall.
//
// Why this exists: the chat had NO component test at all. Its two visible
// states — "a real model answered" and "the backend is unreachable, these are
// canned answers" — were only distinguishable by reading the code, and the
// `/chat` response now also reports WHICH model answered. These checks mount
// the real widget with a stubbed `fetch` (nothing leaves the process) and read
// the rendered DOM.
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

// jsdom has no layout engine, so scrollIntoView (which the widget calls when a
// new message arrives) does not exist. Stubbing it is honest here: the check is
// about what is rendered, not where it scrolls.
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = function scrollIntoView() {};
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const server = await createServer({
  root,
  configFile: path.join(root, 'scripts/render-check/vite.config.mts'),
  server: { middlewareMode: true, watch: null, hmr: false },
  optimizeDeps: { noDiscovery: true, include: [] },
  appType: 'custom',
  logLevel: 'error',
});

const { AppThemeProvider } = await server.ssrLoadModule('/src/shared/contexts/ThemeProvider.tsx');
const { LanguageProvider } = await server.ssrLoadModule('/src/shared/contexts/LanguageProvider.tsx');
const Widget = (await server.ssrLoadModule('/src/shared/components/FloatingAIChatWidget.tsx')).default;

let checks = 0;
const check = (name, fn) => { fn(); console.log(`ok ${++checks} - ${name}`); };
const settle = async (ms = 40) => { await act(async () => { await new Promise((r) => setTimeout(r, ms)); }); };

/** Route the widget's fetch to a scripted response. Nothing reaches the network. */
let scripted = null;
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (scripted) return scripted(url, init);
  return new Response(JSON.stringify({ error: 'no script' }), { status: 500 });
};

function openWidget(host) {
  const toggle = host.querySelector('button[aria-label="Open Vriddhi AI Assistant"]');
  assert.ok(toggle, 'the floating "Ask AI" button should be rendered');
  toggle.click();
}

async function send(host, text) {
  const box = host.querySelector('textarea');
  assert.ok(box, 'the composer textarea should be rendered');
  const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
  await act(async () => {
    setter.call(box, text);
    box.dispatchEvent(new window.Event('input', { bubbles: true }));
  });
  const sendBtn = host.querySelector('button[aria-label="Send message"]');
  assert.ok(sendBtn, 'the send button should be rendered');
  await act(async () => { sendBtn.click(); });
  await settle(80);
}

async function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const r = createRoot(host);
  await act(async () => {
    r.render(
      React.createElement(AppThemeProvider, null,
        React.createElement(LanguageProvider, null, React.createElement(Widget))),
    );
  });
  return { host, r };
}

// ─── 1. A real model answer is attributed ────────────────────────────────────
{
  const { host, r } = await mount();
  scripted = async () =>
    new Response(JSON.stringify({
      success: true,
      message: { role: 'assistant', content: '### 📊 Attendance\n> **Key takeaway**: 82%.' },
      answeredBy: { provider: 'gemini', model: 'gemini-3.1-flash-lite' },
      audience: 'staff',
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });

  openWidget(host);
  await settle();
  await send(host, 'What is my attendance?');

  const badges = host.querySelectorAll('[data-testid="ai-chat-answered-by"]');
  check('a server answer shows which model produced it', () => {
    assert.equal(badges.length, 1, `expected exactly one attribution badge, got ${badges.length}`);
    assert.match(badges[0].textContent, /Gemini/);
    assert.match(badges[0].textContent, /staff/, 'the premium route must be distinguishable from the cheap one');
    assert.match(badges[0].getAttribute('title') || '', /gemini-3\.1-flash-lite/);
  });

  check('a live answer does not show the offline badge', () => {
    assert.equal(host.querySelector('[data-testid="ai-chat-offline-indicator"]'), null);
  });

  await act(async () => r.unmount());
  host.remove();
}

// ─── 2. An older server that sends no attribution still renders ─────────────
{
  const { host, r } = await mount();
  scripted = async () =>
    new Response(JSON.stringify({
      success: true,
      message: { role: 'assistant', content: '### Answer\nFine.' },
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });

  openWidget(host);
  await settle();
  await send(host, 'hello');

  check('an answer with no attribution renders without a badge or a crash', () => {
    const bubbles = host.querySelectorAll('.rounded-2xl');
    assert.ok(bubbles.length > 0, 'the reply should still render');
    assert.equal(
      host.querySelectorAll('[data-testid="ai-chat-answered-by"]').length,
      0,
      'no attribution should mean no badge, not a badge saying "unknown"',
    );
    assert.doesNotMatch(host.textContent, /undefined/);
  });

  await act(async () => r.unmount());
  host.remove();
}

// ─── 3. Backend down: the degraded mode must be VISIBLE ─────────────────────
{
  const { host, r } = await mount();
  scripted = async () => { throw new TypeError('Failed to fetch'); };

  openWidget(host);
  await settle();
  await send(host, 'How do I check my fees?');

  check('an unreachable backend flips the header to "Offline answers"', () => {
    const indicator = host.querySelector('[data-testid="ai-chat-offline-indicator"]');
    assert.ok(indicator, 'the offline indicator must be shown — otherwise canned answers look live');
    assert.match(indicator.textContent, /Offline/i);
  });

  check('a locally composed answer carries no model attribution', () => {
    assert.equal(
      host.querySelectorAll('[data-testid="ai-chat-answered-by"]').length,
      0,
      'the offline composer is not a model and must not be attributed to one',
    );
  });

  await act(async () => r.unmount());
  host.remove();
}

// ─── 4. The daily quota wall is explained, not reported as a bug ─────────────
{
  const { host, r } = await mount();
  scripted = async () =>
    new Response(JSON.stringify({
      error: 'chat_quota_exceeded',
      message: '### Daily limit reached\nYou have used today\'s 20 questions. Resets at midnight.',
    }), { status: 429, headers: { 'Content-Type': 'application/json' } });

  openWidget(host);
  await settle();
  await send(host, 'one more question');

  check('hitting the daily cap shows the server explanation', () => {
    assert.match(host.textContent, /Daily limit reached/);
    // 429 is an answer, not a transport failure: the badge must not say offline.
    assert.equal(host.querySelector('[data-testid="ai-chat-offline-indicator"]'), null);
  });

  await act(async () => r.unmount());
  host.remove();
}

// ─── 5. The HTML-shell trap ─────────────────────────────────────────────────
// A hosting rewrite returns index.html with HTTP 200 for an unknown path. That
// must never be rendered as an answer (it used to be reachable via a relative
// API URL), so it has to fall through to the local composer and show offline.
{
  const { host, r } = await mount();
  scripted = async () =>
    new Response('<!doctype html><html><body>app shell</body></html>', {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
    });

  openWidget(host);
  await settle();
  await send(host, 'what is marginal costing?');

  check('an HTML app shell is never treated as an AI answer', () => {
    assert.doesNotMatch(host.textContent, /doctype html/i);
    assert.ok(
      host.querySelector('[data-testid="ai-chat-offline-indicator"]'),
      'a non-JSON 200 means the API was never reached, so the UI must say so',
    );
  });

  await act(async () => r.unmount());
  host.remove();
}

globalThis.fetch = realFetch;
console.log(`\n${checks}/7 ai-chat checks passed`);
await server.close();
process.exit(0);

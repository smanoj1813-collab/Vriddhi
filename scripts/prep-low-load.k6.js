// Controlled low-load check for the Prep student flow.
// Deliberately capped at 10 VUs and ~100 seconds. This script performs one
// journey per VU and writes ONLY prep_progress for the token's user.
// Do not use real student accounts; progress records are not auto-cleaned.
import http from 'k6/http';
import { check, fail, sleep } from 'k6';

const MAX_VUS = 10;
const APPROVAL = 'YES_10_VU_2_MIN_PREP_PROGRESS_WRITES';
const ALLOWED_HOSTS = new Set([
  'api-cpxn2nkpwa-el.a.run.app',
  'asia-south1-vriddhi-academic.cloudfunctions.net',
]);

function apiBase() {
  if (__ENV.PRODUCTION_APPROVED !== APPROVAL) {
    throw new Error(`Set PRODUCTION_APPROVED=${APPROVAL} only after confirming the production test window.`);
  }
  if (!__ENV.API_BASE_URL) throw new Error('API_BASE_URL is required (must end in /api).');
  // k6's runtime does not expose the browser/Node URL global in all builds;
  // accept only the narrow https://host/api form without relying on URL().
  const baseMatch = /^https:\/\/([^/:?#]+)(\/[^?#]*)?$/i.exec(__ENV.API_BASE_URL);
  const host = baseMatch?.[1]?.toLowerCase();
  const path = (baseMatch?.[2] || '').replace(/\/$/, '');
  if (!baseMatch || !ALLOWED_HOSTS.has(host) || path !== '/api') {
    throw new Error('Refusing target: API_BASE_URL must be the approved Vriddhi production API host and end in /api.');
  }
  return __ENV.API_BASE_URL.replace(/\/$/, '');
}

const BASE = apiBase();
if (__ENV.SYNTHETIC_ACCOUNTS_CONFIRMED !== 'YES_ALL_10_ARE_SYNTHETIC') {
  throw new Error('Confirm all 10 token owners are synthetic test accounts before proceeding.');
}
if (!__ENV.TEST_TOKEN_FILE) throw new Error('TEST_TOKEN_FILE is required; do not paste tokens into chat or commit them.');
const TOKENS = open(__ENV.TEST_TOKEN_FILE)
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter(Boolean);
if (TOKENS.length !== MAX_VUS || TOKENS.some((token) => token.split('.').length !== 3)) {
  throw new Error(`TEST_TOKEN_FILE must contain exactly ${MAX_VUS} Firebase ID tokens, one per synthetic account, one token per line.`);
}

export const options = {
  discardResponseBodies: false,
  scenarios: {
    controlled_ramp: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '15s', target: 1 },
        { duration: '15s', target: 3 },
        { duration: '15s', target: 5 },
        { duration: '15s', target: MAX_VUS },
        { duration: '30s', target: MAX_VUS },
        { duration: '10s', target: 0 },
      ],
      gracefulRampDown: '10s',
      gracefulStop: '15s',
    },
  },
  thresholds: {
    http_req_failed: [{ threshold: 'rate<0.05', abortOnFail: true, delayAbortEval: '20s' }],
    http_req_duration: [{ threshold: 'p(95)<5000', abortOnFail: true, delayAbortEval: '30s' }],
  },
};

const params = (token) => ({
  headers: token ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } : {},
  timeout: '10s',
  tags: { test: 'prep-low-load' },
});

function getJson(path, token) {
  const response = http.get(`${BASE}${path}`, params(token));
  if (!check(response, { [`${path} returns 200`]: (r) => r.status === 200 })) return null;
  try {
    return response.json();
  } catch (_) {
    fail(`Expected JSON from ${path}; response body was not logged.`);
  }
}

export function setup() {
  const response = http.get(`${BASE}/health`, { timeout: '10s', tags: { test: 'prep-low-load' } });
  if (response.status !== 200) throw new Error(`Health check failed with HTTP ${response.status}; load was not started.`);
  return { startedAt: new Date().toISOString() };
}

export default function () {
  const token = TOKENS[__VU - 1];
  if (!token) fail(`No synthetic test token assigned to VU ${__VU}.`);

  const subjects = getJson('/prep/subjects', null);
  if (!subjects?.data?.length) fail('No published Prep subjects returned; stopping this VU before writes.');
  const subject = subjects.data[0];
  sleep(1);

  const topics = getJson(`/prep/subjects/${encodeURIComponent(subject.id)}/topics`, null);
  if (!topics?.data?.length) fail('No published topics returned; stopping this VU before writes.');
  const topic = topics.data[0];
  sleep(1);

  if (!getJson(`/prep/subjects/${encodeURIComponent(subject.id)}/topics/${encodeURIComponent(topic.id)}`, null)) return;
  sleep(1);

  if (!getJson(`/prep/practice?topicId=${encodeURIComponent(topic.id)}&count=1`, null)) return;
  sleep(1);

  if (!getJson('/prep/progress', token)) return;
  sleep(1);

  const write = http.post(
    `${BASE}/prep/progress`,
    JSON.stringify({ topicId: topic.id, visitedTab: 'content' }),
    params(token),
  );
  check(write, { 'synthetic learner progress write returns 200': (r) => r.status === 200 });

  // One journey only per synthetic account. Avoid an accidental repeat loop.
  sleep(120);
}

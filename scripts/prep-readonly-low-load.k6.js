// Read-only low-load check for the public Prep browsing journey.
// Hard-capped at 20 VUs for ~100 seconds: health is checked once, then each
// VU performs one subjects -> topics -> topic detail -> practice journey.
// No authentication is used and this script sends no writes.
import http from 'k6/http';
import { check, fail, sleep } from 'k6';

const MAX_VUS = 20;
const APPROVAL = 'YES_READ_ONLY_20_VU_2_MIN_PROD_TEST';
const ALLOWED_HOSTS = new Set([
  'api-cpxn2nkpwa-el.a.run.app',
  'asia-south1-vriddhi-academic.cloudfunctions.net',
]);

if (__ENV.READ_ONLY_PRODUCTION_APPROVED !== APPROVAL) {
  throw new Error(`Set READ_ONLY_PRODUCTION_APPROVED=${APPROVAL} after confirming this read-only production run.`);
}
if (!__ENV.API_BASE_URL) throw new Error('API_BASE_URL is required and must end in /api.');
// k6's runtime does not expose the browser/Node URL global in all builds, so
// validate the deliberately narrow https://host/api form without URL().
const baseMatch = /^https:\/\/([^/:?#]+)(\/[^?#]*)?$/i.exec(__ENV.API_BASE_URL);
const host = baseMatch?.[1]?.toLowerCase();
const path = (baseMatch?.[2] || '').replace(/\/$/, '');
if (!baseMatch || !ALLOWED_HOSTS.has(host) || path !== '/api') {
  throw new Error('Refusing target: API_BASE_URL must be the Vriddhi production API host and end in /api.');
}
const BASE = __ENV.API_BASE_URL.replace(/\/$/, '');

export const options = {
  scenarios: {
    controlled_read_only_ramp: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '12s', target: 1 },
        { duration: '12s', target: 5 },
        { duration: '12s', target: 10 },
        { duration: '12s', target: 15 },
        { duration: '12s', target: MAX_VUS },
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

const params = { timeout: '10s', tags: { test: 'prep-readonly-low-load' } };
let journeyAttempted = false;

function getJson(path) {
  const response = http.get(`${BASE}${path}`, params);
  if (!check(response, { [`${path} returns 200`]: (r) => r.status === 200 })) return null;
  try {
    return response.json();
  } catch (_) {
    fail(`Expected JSON from ${path}; response body was not logged.`);
  }
}

export function setup() {
  const response = http.get(`${BASE}/health`, params);
  if (response.status !== 200) throw new Error(`Health check failed with HTTP ${response.status}; load was not started.`);
}

export default function () {
  // Complete the one real journey per VU; subsequent idle iterations do no I/O.
  // This keeps the 100-second run from interrupting the journey's completion.
  if (journeyAttempted) {
    sleep(120);
    return;
  }
  journeyAttempted = true;

  const subjects = getJson('/prep/subjects');
  if (!subjects?.data?.length) fail('No published Prep subjects returned.');
  const subject = subjects.data[0];
  sleep(1);

  const topics = getJson(`/prep/subjects/${encodeURIComponent(subject.id)}/topics`);
  if (!topics?.data?.length) fail('No published topics returned.');
  const topic = topics.data[0];
  sleep(1);

  if (!getJson(`/prep/subjects/${encodeURIComponent(subject.id)}/topics/${encodeURIComponent(topic.id)}`)) return;
  sleep(1);

  if (!getJson(`/prep/practice?topicId=${encodeURIComponent(topic.id)}&count=1`)) return;

  // The next iteration is an idle wait; it sends no additional requests.
}

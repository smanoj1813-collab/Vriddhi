// Real role dashboards, shared shell, artwork, inbox and settings. Only the
// existing Auth/Firebase/router I/O boundary is stubbed; no live project used.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React, { act } from 'react';
import { loadAllDictionaries } from './dictionaries.mjs';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const server = await createServer({ root, configFile: path.join(root, 'scripts/render-check/vite.config.mts'), server: { middlewareMode: true, watch: null, hmr: false }, optimizeDeps: { noDiscovery: true, include: [] }, appType: 'custom', logLevel: 'error' });
const { AppThemeProvider } = await server.ssrLoadModule('/src/shared/contexts/ThemeProvider.tsx');
const { LanguageProvider } = await server.ssrLoadModule('/src/shared/contexts/LanguageProvider.tsx');
const { DEFAULT_RISK_SETTINGS } = await server.ssrLoadModule('/functions/src/riskCore.ts');
const { riskCheckedLabel } = await server.ssrLoadModule('/src/shared/utils/riskAlertPresentation.ts');
const settle = async () => { await act(async () => { await new Promise(resolve => setTimeout(resolve, 30)); }); };
const views = new Set();
let checks = 0;
const check = (name, fn) => { fn(); console.log(`ok ${++checks} - ${name}`); };
async function mount(file, props = {}) {
  const Comp = (await server.ssrLoadModule(file)).default;
  const host = document.createElement('div'); document.body.appendChild(host);
  const reactRoot = createRoot(host), client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } });
  const render = async (p = props) => { await act(async () => reactRoot.render(React.createElement(QueryClientProvider, { client }, React.createElement(AppThemeProvider, null, React.createElement(LanguageProvider, null, React.createElement(Comp, p)))))); await settle(); await settle(); };
  const view = { host, client, text: () => host.textContent.replace(/\s+/g, ' '), q: s => host.querySelector(s), all: s => [...host.querySelectorAll(s)], byText: (s, text) => [...host.querySelectorAll(s)].find(el => el.textContent.trim() === text), render,
    click: async el => { assert.ok(el, 'Expected clickable element'); await act(async () => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))); await settle(); await settle(); },
    close: async () => { await act(async () => reactRoot.unmount()); client.clear(); host.remove(); views.delete(view); } };
  views.add(view); await render(); return view;
}
const type = async (el, value) => { assert.ok(el); await act(async () => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, value); el.dispatchEvent(new Event('input', { bubbles: true })); }); await settle(); };
const select = async (el, value) => { assert.ok(el); await act(async () => { el.value = value; el.dispatchEvent(new Event('change', { bubbles: true })); }); await settle(); };
const submit = async el => { assert.ok(el); await act(async () => el.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))); await settle(); await settle(); };
const baseAlert = (id, extra = {}) => ({ id: id.repeat(64), key: `assignment:${id}`, category: 'assignment', severity: 'critical', title: 'Assignment submission missing', message: 'DBMS worksheet passed its deadline with no completed submission recorded.', path: '/student/assignments', subjectUid: 'faculty-1', subjectName: 'Teaching member', state: 'active', stale: false, read: false, checkedAt: Date.now(), createdAt: Date.now(), updatedAt: Date.now(), ...extra });
function reset(role = 'faculty') {
  localStorage.clear();
  localStorage.setItem('vriddhi_college_id', 'college-a');
  globalThis.__RC_ROLE = role;
  globalThis.__RC_PATHNAME = role === 'student' ? '/student/dashboard' : ['faculty', 'mentor'].includes(role) ? '/faculty/dashboard' : ['hod', 'admin'].includes(role) ? '/admin/hod-dashboard' : role === 'principal' ? '/admin/dashboard' : role === 'superadmin' ? '/superadmin/dashboard' : `/admin/${role}`;
  globalThis.__RC_FIRESTORE_DOCS = [];
  globalThis.__RC_FIRESTORE_COLLECTIONS = {};
  globalThis.__RC_FIRESTORE_BY_PATH = { 'platform/stats': { totalColleges: 12, totalStudents: 540, totalFaculty: 42, totalAdmins: 12, activeColleges: 12, suspendedColleges: 0, topColleges: [], updatedAt: new Date().toISOString() } };
  globalThis.__RC_CALLABLE_ERRORS = {}; globalThis.__RC_CALLABLE_PAYLOADS = [];
  globalThis.__RC_CALLABLE_DATA = {
    getMyAcademicRiskAlerts: { alerts: [], checkedAt: null, truncated: false, canRefresh: false, canConfigure: role === 'principal',
      manualReviewScope: role === 'principal' ? 'college' : role === 'faculty' ? 'self' : null, manualReview: null },
    requestAcademicRiskReview: { accepted: true },
    getFacultyAcademicContext: { enabled: false },
    getMyEmployeeAccess: { employee: null, superadmin: false },
    syncMyIdentity: { success: true },
    getAcademicRiskConfiguration: { settings: { ...DEFAULT_RISK_SETTINGS }, revision: 0, schedules: [], faculty: [{ uid: 'faculty-1', name: 'Teaching member' }], truncated: false },
    saveAcademicRiskConfiguration: { revision: 1 }, saveFacultyRiskWorkSchedule: { success: true },
    markMyAcademicRiskAlertRead: { success: true },
  };
}
const PAGE = '/src/shared/pages/AcademicRiskAlertsPage.tsx';
try {
  const bannerViews = [];
  for (const [role, scene] of [['faculty', 'faculty'], ['mentor', 'faculty'], ['hod', 'hod'], ['admin', 'hod'], ['principal', 'principal'], ['accounts', 'accounts'], ['operations', 'operations'], ['superadmin', 'superadmin'], ['employee', 'employee']]) {
    reset(role); const view = await mount('/src/shared/components/RoleWelcomeBanner.tsx', { role, title: `${role} workspace preview`, subtitle: 'Existing live metrics stay outside this decorative scene.', headingLevel: 1 }); bannerViews.push(view);
    check(`${role}: role-aware illustration and visible heading`, () => { assert.equal(view.q('svg[data-scene]')?.dataset.scene, scene); assert.match(view.q('h1')?.textContent || '', new RegExp(role)); });
    check(`${role}: illustration is decorative, nonfocusable and makes no image requests`, () => { assert.equal(view.q('svg[data-scene]')?.getAttribute('aria-hidden'), 'true'); assert.equal(view.q('svg[data-scene]')?.getAttribute('focusable'), 'false'); assert.equal(view.all('img,image,iframe').length, 0); });
  }
  check('all role scenes can coexist without SVG resource collisions', () => { const ids = [...document.querySelectorAll('svg[data-scene] [id]')].map(el => el.id); assert.equal(new Set(ids).size, ids.length); });
  for (const view of bannerViews) await view.close();

  for (const [role, file, scene, retained] of [
    ['faculty', '/src/modules/faculty/pages/FacultyDashboard.tsx', 'faculty', /My Attendance/],
    ['hod', '/src/modules/admin/pages/HODDashboard.tsx', 'hod', /Department of Science/],
    ['principal', '/src/modules/admin/pages/AdminDashboard.tsx', 'principal', /Principal Dashboard/],
    ['accounts', '/src/modules/office/pages/AccountsDesk.tsx', 'accounts', /Fees outstanding/],
    ['operations', '/src/modules/office/pages/OperationsDesk.tsx', 'operations', /Operations Desk/],
    ['superadmin', '/src/modules/superadmin/pages/SuperAdminDashboard.tsx', 'superadmin', /Super Admin Console/],
    ['employee', '/src/modules/employee/pages/EmployeeDashboard.tsx', 'employee', /No colleges have been assigned/],
  ]) {
    reset(role); const view = await mount(file); await settle();
    check(`${role} actual dashboard: landing-style artwork is integrated`, () => assert.ok(view.q(`.portal-role-banner svg[data-scene="${scene}"]`)));
    check(`${role} actual dashboard: previous role content remains`, () => assert.match(view.text(), retained));
    if (['faculty', 'hod', 'principal'].includes(role)) check(`${role} actual dashboard: scoped scheduled Risk Alerts entry is present, without a self-check promise`, () => { assert.ok(view.q('section[aria-label="Academic risk alerts"] a[href$="/risk-alerts"]')); assert.match(view.text(), /No completed check yet/); assert.doesNotMatch(view.text(), /Scheduled snapshot|Run your first check/); });
    if (role === 'faculty') {
      const action = view.all('button').find(b => b.textContent.includes('My Attendance'));
      check('faculty quick action: native keyboard-operable button has an animated decorative icon', () => { assert.equal(action?.type, 'button'); assert.ok(action.querySelector('.portal-interactive-icon[aria-hidden="true"]')); });
      await view.click(action); check('faculty quick action: preserved self-attendance destination', () => assert.equal(globalThis.__navigated, '/faculty/my-attendance'));
    }
    await view.close();
  }

  for (const role of ['faculty', 'hod', 'principal', 'accounts', 'operations', 'superadmin']) {
    reset(role); const view = await mount('/src/shared/components/Layout.tsx', { children: React.createElement('p', null, 'Protected role content') });
    check(`${role} shell: navigation icons opt into shared hover/focus motion`, () => { assert.ok(view.all('.portal-motion-target .portal-interactive-icon').length > 0); assert.match(view.text(), /Protected role content/); });
    check(`${role} shell: Risk Alerts respects the role permission boundary`, () => { const entries = view.all('[role="button"],button').filter(el => el.textContent.trim() === 'Risk Alerts'); assert.equal(entries.length > 0, ['faculty', 'hod', 'principal'].includes(role)); });
    if (['hod', 'principal'].includes(role)) {
      await view.click(view.q('nav button[aria-label="More"]'));
      check(`${role} navigation: college Curriculum Insights and Progress remain available`, () => {
        assert.ok(view.q('[role="dialog"] a[href="/admin/academic-insights"]'));
        assert.ok(view.q('[role="dialog"] a[href="/admin/curriculum-progress"]'));
      });
    }
    if (role === 'superadmin') {
      const drawer = () => view.q('.MuiDrawer-paper');
      const group = label => [...drawer().querySelectorAll('[aria-expanded]')].find(el => el.getAttribute('aria-label') === label);
      const expanded = () => [...drawer().querySelectorAll('[aria-expanded="true"]')];
      const expectedGroups = {
        Institutions: [['Colleges', '/superadmin/colleges'], ['Universities', '/superadmin/universities'], ['Create College', '/superadmin/colleges/new']],
        'People & Access': [
          ['Admins', '/superadmin/admins'], ['Create Admin', '/superadmin/admins/new'], ['Access Control', '/superadmin/access'],
          ['Platform Employees', '/superadmin/employees'], ['Manage Faculty', '/superadmin/faculty'], ['Import Faculty', '/superadmin/faculty/import'],
          ['Manage Students', '/superadmin/students'], ['Import Students', '/superadmin/students/import'], ['Regenerate Credentials', '/superadmin/credentials/regenerate'],
        ],
        Academics: [
          ['Curriculum', '/superadmin/curriculum'], ['Workflow Inbox', '/admin/workflow-inbox'], ['Prep Content Studio', '/superadmin/prep-studio'],
          ['Question Bank', '/superadmin/question-bank'],
        ],
        'Billing & Products': [['Comparison', '/superadmin/comparison'], ['Billing', '/superadmin/billing'], ['Products & Access MIS', '/superadmin/products']],
        System: [['System Management', '/superadmin/system-management'], ['System Health', '/superadmin/health'], ['Settings', '/admin/settings']],
      };
      check('Super Admin sidebar: Dashboard stays current above five closed, keyboard-focusable groups', () => {
        assert.deepEqual([...drawer().querySelectorAll('[aria-expanded]')].map(el => el.textContent), Object.keys(expectedGroups));
        assert.equal(expanded().length, 0);
        assert.equal(drawer().querySelector('[aria-current="page"]').textContent, 'Dashboard');
        assert.equal(drawer().querySelector('ul').querySelectorAll(':scope > li').length, 6);
        for (const label of Object.keys(expectedGroups)) { assert.equal(group(label).getAttribute('role'), 'button'); assert.equal(group(label).tabIndex, 0); }
      });
      const callableCount = globalThis.__RC_CALLABLE_PAYLOADS.length;
      const visited = ['/superadmin/dashboard'];
      for (const [label, children] of Object.entries(expectedGroups)) {
        await view.click(group(label));
        check(`Super Admin ${label}: one expanded group with a labelled panel and every existing destination`, () => {
          assert.equal(expanded().length, 1);
          assert.equal(drawer().querySelector('ul').querySelectorAll(':scope > :not(li):not(style):not(script)').length, 0);
          const toggle = group(label), panel = document.getElementById(toggle.getAttribute('aria-controls'));
          assert.equal(panel.getAttribute('role'), 'group');
          assert.equal(panel.getAttribute('aria-labelledby'), toggle.id);
          assert.deepEqual([...panel.querySelectorAll('[role="button"]')].map(el => el.textContent), children.map(([name]) => name));
        });
        for (const [name, destination] of children) {
          const panel = document.getElementById(group(label).getAttribute('aria-controls'));
          const button = [...panel.querySelectorAll('[role="button"]')].find(el => el.textContent === name);
          await view.click(button);
          assert.equal(globalThis.__navigated, destination, `Super Admin ${name} still opens ${destination}`);
          visited.push(destination);
        }
      }
      check('Super Admin sidebar: all 23 intended destinations remain reachable without additional callable requests', () => {
        const layout = readFileSync(path.join(root, 'src/shared/components/layout/navConfig.tsx'), 'utf8');
        const flatSource = layout.slice(layout.indexOf('export const navItems'), layout.indexOf('export interface SidebarLeaf'));
        const declared = [...flatSource.matchAll(/\{\s*label:\s*"[^"]+",\s*path:\s*"([^"]+)"[^\n]*roles:\s*\[[^\]]*"superadmin"[^\]]*\]/g)].map(match => match[1]);
        assert.equal(visited.length, 23); assert.equal(new Set(visited).size, 23);
        assert.deepEqual([...new Set(declared)].sort(), [...visited].sort());
        assert.equal(globalThis.__RC_CALLABLE_PAYLOADS.length, callableCount);
      });
      await view.click(group('System'));
      check('Super Admin sidebar: a group can be closed completely', () => assert.equal(expanded().length, 0));
      const institutions = group('Institutions');
      await act(async () => institutions.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })));
      await settle();
      check('Super Admin sidebar: Enter opens a disclosure through the real MUI keyboard handler', () => assert.equal(institutions.getAttribute('aria-expanded'), 'true'));
      for (const [pathname, label, destination] of [
        ['/superadmin/students/import', 'People & Access', 'Import Students'],
        ['/superadmin/faculty/import', 'People & Access', 'Import Faculty'],
        ['/superadmin/admins/new', 'People & Access', 'Create Admin'],
        ['/superadmin/colleges/new', 'Institutions', 'Create College'],
        ['/superadmin/colleges/college-a/edit', 'Institutions', 'Colleges'],
        ['/superadmin/faculty/profile-1', 'People & Access', 'Manage Faculty'],
        ['/admin/workflow-inbox', 'Academics', 'Workflow Inbox'],
        ['/admin/settings', 'System', 'Settings'],
      ]) {
        globalThis.__RC_PATHNAME = pathname; await view.render();
        check(`Super Admin ${pathname}: route changes reveal the owning group and only the most specific destination`, () => {
          assert.equal(expanded().length, 1); assert.equal(expanded()[0], group(label));
          assert.deepEqual([...drawer().querySelectorAll('.Mui-selected')].map(el => el.textContent), [destination]);
          assert.equal(drawer().querySelector('[aria-current="page"]').textContent, destination);
        });
      }
      await view.click(group('System'));
      check('Super Admin sidebar: even an active group may be closed manually', () => assert.equal(expanded().length, 0));
      globalThis.__RC_PATHNAME = '/superadmin'; await view.render();
      check('Super Admin index: Dashboard remains selected on the index route', () => {
        assert.equal(expanded().length, 0); assert.equal(drawer().querySelector('[aria-current="page"]').textContent, 'Dashboard');
      });
      await view.click(drawer().querySelector('button[aria-label="Collapse sidebar"]'));
      check('Super Admin compact rail: all five group icons keep accessible names and do not claim hidden panels are open', () => {
        assert.equal(localStorage.getItem('vriddhi-sidebar-collapsed'), 'true');
        for (const label of Object.keys(expectedGroups)) { assert.ok(group(label)); assert.equal(group(label).getAttribute('aria-expanded'), 'false'); }
      });
      delete globalThis.__navigated;
      await view.click(group('People & Access'));
      check('Super Admin compact rail: selecting a group expands its choices without navigating to the first child', () => {
        assert.equal(localStorage.getItem('vriddhi-sidebar-collapsed'), 'false');
        assert.equal(group('People & Access').getAttribute('aria-expanded'), 'true');
        assert.equal(globalThis.__navigated, undefined);
        assert.ok(drawer().textContent.includes('Import Students'));
      });
      await view.click(view.q('nav button[aria-label="More"]'));
      check('Super Admin mobile More: the same five groups plus four unchanged bottom tabs cover all 23 destinations exactly once', () => {
        const dialog = view.q('[role="dialog"]');
        assert.deepEqual([...dialog.querySelectorAll('section h2')].map(el => el.textContent), Object.keys(expectedGroups));
        const paths = [...dialog.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
        paths.push('/superadmin/dashboard', '/superadmin/colleges', '/superadmin/admins', '/superadmin/universities');
        assert.equal(paths.length, 23); assert.equal(new Set(paths).size, 23);
        assert.deepEqual(paths.sort(), visited.sort());
        assert.ok(!paths.includes('/admin/academic-insights'));
        assert.ok(!paths.includes('/admin/curriculum-progress'));
      });
      const mobileSettings = view.q('[role="dialog"] a[href="/admin/settings"]');
      mobileSettings.addEventListener('click', event => event.preventDefault(), { once: true });
      await view.click(mobileSettings);
      check('Super Admin mobile More: choosing a destination closes the sheet', () => assert.equal(view.q('[role="dialog"]'), null));
      const dictionaries = await loadAllDictionaries(server);
      for (const language of ['hi', 'kn', 'ta', 'te', 'ml', 'en']) {
        await select(view.q('select'), language);
        check(`Super Admin groups: ${language} translates new headings and the sidebar control without changing access`, () => {
          for (const key of ['institutions', 'peopleAccess', 'billingProducts', 'system']) assert.ok([...drawer().querySelectorAll('[aria-expanded]')].find(el => el.getAttribute('aria-label') === dictionaries[language][`nav.${key}`]));
          assert.ok([...drawer().querySelectorAll('button')].find(el => el.getAttribute('aria-label') === dictionaries[language]['nav.collapseSidebar']));
        });
      }
    }
    await view.close();
  }

  reset('student');
  const missed = baseAlert('a'), warning = baseAlert('b', { category: 'attendance', severity: 'warning', title: 'Recorded missed classes', path: '/student/attendance', state: 'unverified', stale: true });
  const coverage = baseAlert('c', { category: 'coverage', severity: 'info', title: 'Some academic checks need more data', message: 'Assigned attendance policy is missing.\nA register import is incomplete.' });
  const resolved = baseAlert('d', { state: 'resolved', title: 'Previously cleared assignment' });
  // A stale server response must not restore the removed manual-scan action.
  globalThis.__RC_CALLABLE_DATA.getMyAcademicRiskAlerts = { alerts: [warning, missed, coverage, resolved], checkedAt: Date.now(), canRefresh: true, canConfigure: false, truncated: false, manualReviewScope: null, manualReview: null };
  let view = await mount(PAGE);
  check('student inbox: active risks, history and coverage are separate', () => { assert.match(view.text(), /2 attention items/); assert.match(view.text(), /Coverage warnings — not confirmed risks/); assert.doesNotMatch(view.text(), /Previously cleared assignment/); });
  check('student inbox: compact last-check timestamp replaces the explanatory paragraphs, without a manual-check button', () => { assert.match(view.text(), /Last check:/); assert.doesNotMatch(view.text(), /Not checked yet|large rosters|Scheduled snapshot|deadlines between reviews|College accounts cannot run checks manually/); for (const label of ['Check my records now', 'Check my risk status', 'Request college risk review']) assert.ok(!view.byText('button', label)); assert.doesNotMatch(view.text(), /on demand|request a new check|over four hours old/); });
  check('student inbox: no interval, focus or reconnect poller remains', () => { const query = view.client.getQueryCache().getAll().find(q => q.queryKey[0] === 'academic-risk-alerts'); assert.ok(query); assert.equal(query.options.refetchInterval, false); assert.equal(query.options.refetchOnWindowFocus, false); assert.equal(query.options.refetchOnReconnect, false); });
  check('student inbox: opening the page reads saved results but does not automatically recompute records', () => { assert.equal(globalThis.__RC_CALLABLE_PAYLOADS.filter(c => c.name === 'getMyAcademicRiskAlerts').length, 1); assert.equal(globalThis.__RC_CALLABLE_PAYLOADS.filter(c => c.name === 'refreshMyAcademicRiskAlerts').length, 0); });
  check('student inbox: critical before warnings; incomplete rechecks remain explicitly unverified', () => { assert.match(view.all('article h2')[0].textContent, /Assignment/); assert.match(view.text(), /Recheck needed — not confirmed current/); });
  check('student inbox: incomplete policy is not shown as a confirmed eligibility conclusion', () => { assert.match(view.text(), /Assigned attendance policy is missing/); assert.match(view.text(), /never a default university/); });
  check('student inbox: permission-based push stays optional and never asks automatically', () => { assert.match(view.text(), /Push has not been configured/); const b = view.byText('button', 'Enable push'); assert.equal(b?.disabled, true); assert.ok(view.q('a[href="/student/assignments"]')); });
  check('student inbox: read and state filters use native accessible controls', () => { assert.ok(view.q('button[aria-pressed="true"]')); assert.ok(view.q('select[id]') && document.querySelector(`label[for="${view.q('select').id}"]`)); assert.ok(view.byText('button', 'Mark read')); });
  await view.click(view.byText('button', 'Mark read'));
  check('student inbox: acknowledgement sends only the owned alert id, never a resolution or recipient', () => assert.deepEqual(globalThis.__RC_CALLABLE_PAYLOADS.find(c => c.name === 'markMyAcademicRiskAlertRead'), { name: 'markMyAcademicRiskAlertRead', payload: { id: missed.id } }));
  const inboxReads = globalThis.__RC_CALLABLE_PAYLOADS.filter(c => c.name === 'getMyAcademicRiskAlerts').length;
  await view.click(view.byText('button', 'Refresh inbox'));
  check('student inbox: explicit inbox refresh only reloads saved results and cannot trigger a scan', () => { assert.equal(globalThis.__RC_CALLABLE_PAYLOADS.filter(c => c.name === 'getMyAcademicRiskAlerts').length, inboxReads + 1); assert.equal(globalThis.__RC_CALLABLE_PAYLOADS.filter(c => c.name === 'refreshMyAcademicRiskAlerts').length, 0); });
  await select(view.q('select'), 'attendance');
  check('student inbox: category filter preserves only matching risks', () => { assert.equal(view.all('article').length, 1); assert.match(view.all('article')[0].textContent, /Recorded missed classes/); });
  await select(view.q('select'), 'all'); await view.click(view.byText('button', 'History'));
  check('student inbox: history distinguishes resolved records from current warnings', () => { assert.equal(view.all('article').length, 1); assert.match(view.text(), /Previously cleared assignment/); });
  await view.close();

  for (const legacy of ['daily', 'monthly', undefined]) {
    reset('student');
    const checkedAt = Date.UTC(2026, 10, 15, 6, 41);
    Object.assign(globalThis.__RC_CALLABLE_DATA.getMyAcademicRiskAlerts, { reviewCadence: legacy, checkedAt });
    view = await mount(PAGE);
    check(`legacy risk metadata: ${legacy || 'old backend'} keeps the saved timestamp without schedule prose or a scan control`, () => {
      assert.ok(view.text().includes(`Last check: ${riskCheckedLabel(checkedAt)}`));
      assert.doesNotMatch(view.text(), /reviews start|follow the deployed server schedule|Scheduled snapshot|Refresh inbox only reloads/);
      assert.ok(!view.byText('button', 'Check my risk status'));
    });
    await view.close();
  }

  for (const role of ['student', 'faculty', 'mentor', 'hod', 'admin', 'principal']) {
    reset(role);
    globalThis.__RC_CALLABLE_DATA.getMyAcademicRiskAlerts.canRefresh = true; // legacy capability must be ignored
    view = await mount(PAGE);
    const savedLoads = globalThis.__RC_CALLABLE_PAYLOADS.filter(c => c.name === 'getMyAcademicRiskAlerts').length;
    await view.click(view.byText('button', 'Refresh inbox'));
    const manual = role === 'faculty' || role === 'principal';
    check(`${role}: inbox refresh reads saved results; only Faculty/Principals get a manual review control, never the retired scan`, () => { assert.ok(!view.byText('button', 'Check my records now')); assert.doesNotMatch(view.text(), /Checking records|on demand|request a new check/); assert.doesNotMatch(view.text(), /College accounts cannot run checks manually|Scheduled snapshot|large rosters finish in batches/); assert.match(view.text(), role === 'student' || role === 'faculty' || role === 'mentor' ? /Last check:/ : /Latest faculty check:/); assert.ok(view.byText('button', 'Refresh inbox')); assert.equal(!!view.byText('button', 'Check my risk status'), role === 'faculty'); assert.equal(!!view.byText('button', 'Request college risk review'), role === 'principal'); assert.equal(manual, view.text().includes(role === 'principal' ? 'One college review per IST day' : role === 'faculty' ? 'One personal review per IST day' : 'per IST day')); assert.equal(globalThis.__RC_CALLABLE_PAYLOADS.filter(c => c.name === 'getMyAcademicRiskAlerts').length, savedLoads + 1); assert.equal(globalThis.__RC_CALLABLE_PAYLOADS.filter(c => c.name === 'refreshMyAcademicRiskAlerts').length, 0); });
    await view.close();
  }
  reset('faculty');
  view = await mount(PAGE);
  await view.click(view.byText('button', 'Check my risk status'));
  check('faculty inbox: the manual review button requests exactly one scoped review and re-reads saved results', () => {
    const requests = globalThis.__RC_CALLABLE_PAYLOADS.filter(c => c.name === 'requestAcademicRiskReview');
    assert.equal(requests.length, 1);
    assert.deepEqual(requests[0].payload, {}, 'the client never names a college, subject or period');
    assert.match(view.text(), /Risk review requested\./);
    assert.equal(globalThis.__RC_CALLABLE_PAYLOADS.filter(c => c.name === 'getMyAcademicRiskAlerts').length, 2);
    assert.equal(globalThis.__RC_CALLABLE_PAYLOADS.filter(c => c.name === 'refreshMyAcademicRiskAlerts').length, 0);
  });
  await view.close();
  reset('faculty'); globalThis.__RC_CALLABLE_DATA.requestAcademicRiskReview = { accepted: false, reason: 'already-requested' };
  view = await mount(PAGE);
  await view.click(view.byText('button', 'Check my risk status'));
  check('faculty inbox: a duplicate same-day request is explained instead of silently rescanning', () => assert.match(view.text(), /already requested today \(IST\)/));
  await view.close();
  reset('faculty'); globalThis.__RC_CALLABLE_DATA.getMyAcademicRiskAlerts.manualReview = { status: 'running', processed: 0, errors: 0 };
  view = await mount(PAGE);
  check('faculty inbox: a running review disables the request button and keeps inbox refresh available', () => {
    assert.equal(view.byText('button', 'Check my risk status')?.disabled, true);
    assert.match(view.text(), /Review in progress\. Refresh inbox to check again\./);
    assert.equal(view.byText('button', 'Refresh inbox')?.disabled, false);
  });
  await view.close();
  for (const [review, expected] of [
    [{ status: 'complete', processed: 4, errors: 0 }, /Last requested review finished\./],
    [{ status: 'complete', processed: 4, errors: 2 }, /Review finished with 2 incomplete check\(s\)\./],
    [{ status: 'failed', processed: 0, errors: 1 }, /The last review did not finish\. A new review can be requested on the next IST day\./],
  ]) {
    reset('faculty'); globalThis.__RC_CALLABLE_DATA.getMyAcademicRiskAlerts.manualReview = review;
    view = await mount(PAGE);
    check(`faculty inbox: review status "${review.status}/${review.errors}" is reported honestly`, () => { assert.match(view.text(), expected); assert.equal(view.byText('button', 'Check my risk status')?.disabled, false); });
    await view.close();
  }
  reset('principal');
  view = await mount(PAGE);
  await view.click(view.byText('button', 'Request college risk review'));
  check('principal inbox: the college review request is explicit, scoped and followed by a saved-result reload', () => {
    assert.equal(globalThis.__RC_CALLABLE_PAYLOADS.filter(c => c.name === 'requestAcademicRiskReview').length, 1);
    assert.match(view.text(), /Risk review requested\./);
    assert.equal(globalThis.__RC_CALLABLE_PAYLOADS.filter(c => c.name === 'refreshMyAcademicRiskAlerts').length, 0);
  });
  await view.close();
  reset('faculty'); globalThis.__RC_CALLABLE_ERRORS.requestAcademicRiskReview = { code: 'functions/resource-exhausted', message: 'A review is already running for your college. Try again after it finishes.' };
  view = await mount(PAGE);
  await view.click(view.byText('button', 'Check my risk status'));
  check('faculty inbox: a rejected request surfaces the server reason instead of claiming a review started', () => {
    assert.doesNotMatch(view.text(), /Risk review requested\./);
    assert.match(view.text(), /already running for your college/);
  });
  await view.close();
  reset('student');
  view = await mount('/src/shared/components/RiskAlertsSummary.tsx');
  check('dashboard risk summary: with no saved results it explains the manual review path without promising an automatic review', () => { assert.match(view.text(), /No review has finished yet/); assert.match(view.text(), /Faculty can check their own records; Principals can request a college review/); assert.match(view.text(), /No completed check yet/); assert.doesNotMatch(view.text(), /Scheduled snapshot|Opening or refreshing the inbox|Run your first check|first automatic scheduled review/); });
  await view.close();
  check('risk client: the retired scan endpoint is gone, and the only refresh is an explicit review request', () => {
    for (const file of ['src/shared/services/riskAlertsApi.ts', 'src/shared/hooks/useAcademicRiskAlerts.ts', 'src/shared/pages/AcademicRiskAlertsPage.tsx']) assert.doesNotMatch(readFileSync(path.join(root, file), 'utf8'), /refreshMyAcademicRiskAlerts|canRefresh/);
    const service = readFileSync(path.join(root, 'src/shared/services/riskAlertsApi.ts'), 'utf8');
    assert.match(service, /requestAcademicRiskReview/);
    assert.match(readFileSync(path.join(root, 'src/shared/pages/AcademicRiskAlertsPage.tsx'), 'utf8'), /manualReviewScope/);
  });

  reset('faculty'); globalThis.__RC_CALLABLE_ERRORS.getMyAcademicRiskAlerts = { code: 'functions/unavailable', message: 'Fixture service unavailable' };
  view = await mount(PAGE); await act(async () => { await new Promise(r => setTimeout(r, 1300)); });
  check('inbox failure: actionable retry, never an all-clear/empty-success screen', () => { assert.match(view.text(), /no “all clear” conclusion/); assert.ok(view.byText('button', 'Retry alerts')); assert.doesNotMatch(view.text(), /No attention items in this view/); });
  await view.close();

  reset('hod'); globalThis.__RC_CALLABLE_DATA.getMyAcademicRiskAlerts = { reviewCadence: 'weekly', alerts: [baseAlert('a', { subjectUid: 'another-faculty', path: '/admin/attendance', category: 'class-register', title: 'Class attendance register is unmarked' })], checkedAt: null, truncated: false, canRefresh: false, canConfigure: false };
  view = await mount(PAGE);
  check('HOD inbox: identifies faculty and department scope without exposing configuration controls', () => { assert.match(view.text(), /Faculty · Teaching member/); assert.match(view.text(), /matching department HOD/); assert.ok(!view.byText('button', 'Warning settings')); assert.ok(!view.byText('button', 'Check my records now')); assert.ok(view.q('a[href="/admin/attendance"]')); });
  await view.close();

  reset('principal'); globalThis.__RC_CALLABLE_DATA.getMyAcademicRiskAlerts.canRefresh = false;
  view = await mount(PAGE);
  await view.click(view.byText('button', 'Warning settings')); await settle();
  check('Principal settings: lazy, labelled and version-aware, with all configurable buffers', () => { assert.match(view.text(), /College warning settings/); assert.match(view.text(), /revision 0/); assert.match(view.text(), /Enable academic risk reviews/); assert.match(view.text(), /saving cannot start a check/); assert.doesNotMatch(view.text(), /Run academic early-warning checks|scheduled academic reviews/); assert.equal(view.all('input[type="number"]').length, 7); const region = document.getElementById(view.q('button[aria-expanded="true"]').getAttribute('aria-controls')); assert.ok(region?.textContent.includes('College warning settings')); });
  const numeric = view.all('input[type="number"]'); await type(numeric[2], '4');
  await submit(numeric[0].closest('form'));
  check('Principal settings: save uses reviewed revision and thresholds, never a client-selected tenant', () => { const call = globalThis.__RC_CALLABLE_PAYLOADS.find(c => c.name === 'saveAcademicRiskConfiguration'); assert.equal(call.payload.expectedRevision, 0); assert.equal(call.payload.settings.registerGraceHours, 4); assert.equal(call.payload.collegeId, undefined); assert.match(view.text(), /next requested review; saving does not start a check/); assert.equal(globalThis.__RC_CALLABLE_PAYLOADS.filter(c => c.name === 'refreshMyAcademicRiskAlerts').length, 0); });
  await select(view.q('select[id$="-faculty"]'), 'faculty-1');
  const weekdays = view.all('fieldset input[type="checkbox"]'); await view.click(weekdays[5]);
  await type(view.q('input[id$="-startTime"]'), '09:00'); await type(view.q('input[id$="-endTime"]'), '17:00'); await type(view.q('input[id$="-effectiveFrom"]'), '2026-11-13');
  await submit(view.q('select[id$="-faculty"]').closest('form'));
  check('Principal settings: staff monitoring requires explicit days/hours/dates and chosen verified faculty', () => { const call = globalThis.__RC_CALLABLE_PAYLOADS.find(c => c.name === 'saveFacultyRiskWorkSchedule'); assert.equal(call.payload.facultyUid, 'faculty-1'); assert.deepEqual(call.payload.schedule.days, [5]); assert.equal(call.payload.schedule.startTime, '09:00'); assert.equal(call.payload.schedule.effectiveFrom, '2026-11-13'); assert.match(view.text(), /Working schedule saved for the next requested review/); assert.equal(globalThis.__RC_CALLABLE_PAYLOADS.filter(c => c.name === 'refreshMyAcademicRiskAlerts').length, 0); });
  await view.close();

  const css = readFileSync(path.join(root, 'src/shared/styles/portalExperience.css'), 'utf8');
  check('all-role motion: finite greetings plus hover AND keyboard focus, no perpetual decorative loop', () => { assert.match(css, /prefers-reduced-motion:\s*reduce/); assert.match(css, /\.portal-motion-target:focus-visible \.portal-interactive-icon/); assert.match(css, /\.portal-motion-target:hover \.portal-interactive-icon/); assert.doesNotMatch(css, /animation:[^;]*infinite/); });
  check('login performance: shared Layout and account binding do not statically import data SDK or risk hooks', () => { for (const file of ['src/shared/components/Layout.tsx', 'src/shared/pwa/riskPushAccount.ts']) { const code = readFileSync(path.join(root, file), 'utf8'); assert.doesNotMatch(code, /import\s+(?:[^'";]*\s+from\s+)?['"](?:firebase\/(?:firestore|messaging|functions)|@\/Firebase\/data|[^'"]*useAcademicRiskAlerts)['"]/); } });
  console.log(`\n${checks}/${checks} role and risk render checks passed.`);
} finally {
  for (const view of views) await view.close();
  for (const key of ['__RC_ROLE', '__RC_PATHNAME', '__RC_FIRESTORE_DOCS', '__RC_FIRESTORE_COLLECTIONS', '__RC_FIRESTORE_BY_PATH', '__RC_CALLABLE_ERRORS', '__RC_CALLABLE_PAYLOADS', '__RC_CALLABLE_DATA']) delete globalThis[key];
  await server.close();
}

// Match the existing render runners: some mounted libraries retain timers.
// Exit only after every assertion and server cleanup; thrown assertions still fail.
process.exit(process.exitCode || 0);

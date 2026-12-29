// src/modules/prep/routes.ts
//
// Public Prep catalog routes — the shareable, college-free URL for browsing
// the platform curriculum (issue: "I need a URL link for Prep studio where I
// can check and verify, without assigning a college").
//
// Deliberately OUTSIDE every RoleRoute/ProtectedRoute: the underlying API
// endpoints serve only PUBLISHED content to anonymous callers, so the page is
// safe to open from any shared link. Draft/in-review content stays visible
// only to the superadmin authoring studio.
//
// The viewer is lazy-loaded like every other heavy page in the app: it is
// 1,300+ lines plus the papers views, and eager import put all of it on the
// first paint of every visitor (including logged-out app users who never
// open /prep). The Suspense fallback matches the root route's loading style.

import { lazy, Suspense } from 'react';
import type { RouteObject } from 'react-router-dom';

const PrepPublicViewer = lazy(() => import('./PrepPublicViewer'));

type PrepView = React.ComponentProps<typeof PrepPublicViewer>['view'];

function PrepLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '60vh',
        color: '#476555',
        fontSize: 14,
      }}
    >
      Loading Prep…
    </div>
  );
}

function prepView(view: PrepView): React.ReactNode {
  return (
    <Suspense fallback={<PrepLoading />}>
      <PrepPublicViewer view={view} />
    </Suspense>
  );
}

export const prepRoutes: RouteObject[] = [
  { path: '/prep', element: prepView('hub') },
  { path: '/prep/subject/:subjectId', element: prepView('subject') },
  { path: '/prep/subject/:subjectId/topic/:topicId', element: prepView('topic') },
  { path: '/prep/company/:companyCode', element: prepView('company') },
  // Previous-year university question papers (published only, like the rest).
  { path: '/prep/papers', element: prepView('papers') },
  // Item 3.3 — repeated-question groupings. Declared BEFORE /prep/papers/:paperId
  // so 'repeats' can never be read as a paper id.
  { path: '/prep/papers/repeats', element: prepView('repeats') },
  { path: '/prep/papers/:paperId', element: prepView('paper') },
];

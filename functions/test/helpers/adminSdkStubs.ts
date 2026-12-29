// Test seam for the Admin SDK v14 subpath imports.
//
// firebase-admin v14 removed the `admin.firestore` / `admin.auth` /
// `admin.messaging` namespace accessors, so the historical trick of patching
// properties onto the `firebase-admin` default export no longer intercepts
// anything: src modules now call `getFirestore()` / `getAuth()` /
// `getMessaging()` imported from their subpaths.
//
// Under tsx's CJS transform, a src module's copy of those bindings is taken
// when the module is first imported — so patch the subpath package exports
// BEFORE dynamically importing the module under test (the pattern every
// persistence test here already uses), and restore them in `after()`.
//
// eslint-disable-next-line @typescript-eslint/no-require-imports -- test seam needs the live CJS exports object

export interface AdminSdkStubs {
  firestore?: () => unknown
  auth?: () => unknown
  messaging?: () => unknown
  storage?: () => unknown
}

const TARGETS: Record<keyof AdminSdkStubs, [string, string]> = {
  firestore: ['firebase-admin/firestore', 'getFirestore'],
  auth: ['firebase-admin/auth', 'getAuth'],
  messaging: ['firebase-admin/messaging', 'getMessaging'],
  storage: ['firebase-admin/storage', 'getStorage'],
}

/** Patch the requested Admin SDK factories; returns a restore function. */
export function stubAdminSdk(stubs: AdminSdkStubs): () => void {
  const req = require as NodeRequire
  const restores: Array<() => void> = []
  for (const key of Object.keys(stubs) as Array<keyof AdminSdkStubs>) {
    const value = stubs[key]
    if (!value) continue
    const [pkgPath, exportName] = TARGETS[key]
    const pkg = req(pkgPath) as Record<string, unknown>
    const original = pkg[exportName]
    Object.defineProperty(pkg, exportName, { configurable: true, writable: true, value })
    restores.push(() => {
      Object.defineProperty(pkg, exportName, { configurable: true, writable: true, value: original })
    })
  }
  return () => {
    for (const restore of restores.reverse()) restore()
  }
}

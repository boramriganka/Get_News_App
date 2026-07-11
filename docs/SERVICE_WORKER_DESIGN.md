# Journal — Service Worker Design

**Status:** Design only. Do NOT enable until this document is reviewed and approved.
Per PRD §11.4, the service worker must not be enabled before this design is reviewed.

---

## 1. Cache versioning and invalidation

Each build produces a unique cache name derived from the build hash:

```js
const CACHE_VERSION = '__BUILD_HASH__'; // injected at build time by Vite
const CACHE_NAMES = {
  shell:  `journal-shell-${CACHE_VERSION}`,
  pages:  `journal-pages-${CACHE_VERSION}`,
  images: `journal-images-${CACHE_VERSION}`,
  fonts:  `journal-fonts-${CACHE_VERSION}`,
};
```

On `activate`, delete all caches whose names do not match the current version:

```js
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => !Object.values(CACHE_NAMES).includes(k))
          .map(k => caches.delete(k))
      )
    )
  );
});
```

This ensures old caches are cleaned up the moment a new service worker activates, preventing stale assets.

---

## 2. Eviction policy and storage quota handling

### Eviction by cache

| Cache | Strategy | Max entries | Max age |
|---|---|---|---|
| `journal-shell` | Cache-first (immutable assets) | — | Versioned; replaced on deploy |
| `journal-pages` | Stale-while-revalidate | 50 pages | 24 hours |
| `journal-images` | Cache-first | 200 images | 7 days |
| `journal-fonts` | Cache-first | 10 fonts | 365 days |

### Quota handling

Before caching a new response, check estimated quota:

```js
async function hasStorageQuota(minBytes = 5 * 1024 * 1024) {
  if (!navigator.storage?.estimate) return true;
  const { quota, usage } = await navigator.storage.estimate();
  return (quota - usage) >= minBytes;
}
```

If quota is within 5 MB of the limit, evict the oldest entries from `journal-pages` and `journal-images` before writing. Never evict `journal-shell` or `journal-fonts`.

Use the `Cache-Control` header's `max-age` to expire pages cache entries on retrieval, not just on write.

---

## 3. Update behaviour and user notification

### Update flow

1. On every navigation, the browser fetches the service worker script.
2. If the byte content differs, the browser installs the new worker (`waiting` state).
3. The new worker does not activate until all controlled tabs close (default browser behaviour), **unless** the worker calls `self.skipWaiting()` — see below.

### Approach: prompt, don't force

Do not call `self.skipWaiting()` unconditionally. Forcing activation mid-session can break navigation by swapping the page's serving strategy under an active read. Instead:

1. In the service worker, send a message when the new version is installed:
   ```js
   self.addEventListener('install', event => {
     // After install, notify clients
     event.waitUntil(
       self.clients.matchAll({ includeUncontrolled: true }).then(clients =>
         clients.forEach(c => c.postMessage({ type: 'SW_UPDATE_AVAILABLE' }))
       )
     );
   });
   ```

2. In the app, listen for the message and show a low-interruption toast:
   ```js
   navigator.serviceWorker.addEventListener('message', ({ data }) => {
     if (data?.type === 'SW_UPDATE_AVAILABLE') {
       showUpdateToast(); // "New version available — refresh to update"
     }
   });
   ```

3. When the user clicks "Refresh", call `skipWaiting` via a message and then `window.location.reload()`.

4. If the user dismisses, the update will take effect when they next close all tabs and re-open.

---

## 4. News feed freshness

The news feed must never serve stale data. Rules:

- **Never cache `/api/news`, `/api/top-stories`, or any `/api/*` response.** These are dynamic and must always go to the network.
- **Network-only for all API routes:**
  ```js
  self.addEventListener('fetch', event => {
    const { url } = event.request;
    if (url.includes('/api/')) {
      event.respondWith(fetch(event.request));
      return;
    }
    // ... other strategies below
  });
  ```
- **Stale-while-revalidate for article/topic HTML pages** (see §5): serve the cached shell immediately but always revalidate in the background.

---

## 5. Offline degradation paths

### What works offline

| Route | Offline behaviour | Strategy |
|---|---|---|
| `/` | Serve cached shell; feed shows offline notice | Stale-while-revalidate |
| `/explained/[slug]` | Full article if previously visited | Stale-while-revalidate |
| `/blog/[slug]` | Full essay if previously visited | Stale-while-revalidate |
| `/topic/[id]` | Category page if previously visited | Stale-while-revalidate |
| `/news`, `/news/*` | Offline notice; no stale feed data served | Network-only, fallback page |
| `/library/*` | Saved/history list renders from localStorage; no new fetch | Shell cached; data from localStorage |
| `/search` | Offline notice | Network-only, fallback page |

### Offline fallback page

Precache an `/offline.html` page that:
- Explains the connection is unavailable
- Lists recently cached explainers as links (generated from the pages cache at activate time)
- Does not attempt any fetch

```js
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAMES.shell).then(cache =>
      cache.addAll([
        '/',
        '/offline.html',
        '/fonts/fraunces-variable.woff2',
        '/fonts/newsreader-400.woff2',
        // ... other precached shell assets
      ])
    )
  );
});
```

For a navigation request that fails the network:
```js
event.respondWith(
  fetch(event.request).catch(() =>
    caches.match('/offline.html')
  )
);
```

---

## 6. Private data isolation

Library, Notes, Reading History, and Highlights are private data stored in localStorage. The service worker must never touch these.

Rules:
- The service worker caches only network responses (HTML, CSS, JS, fonts, images). It has no access to localStorage by design (localStorage is not available in service worker scope).
- Notes, highlights, and reading position are never transmitted to any cache.
- Library routes (`/library/*`) use only the cached shell + client-side localStorage — no page-level caching of the content (which is empty HTML anyway, since it's client-rendered from localStorage).
- If a cache storage read/write error occurs for any `journal-*` cache, log the error and fall through to network — never throw to the user.

### Separate cache storage per concern

Private vs. content caches are completely separate `Cache` objects, already separated by the `CACHE_NAMES` scheme in §1. There is no single shared cache that mixes public and private content.

---

## 7. Cross-origin content handling

News stories link to external publications. Rules:

- **Do not cache third-party content.** Only same-origin requests (`url.origin === self.location.origin`) are considered for caching.
- **External favicons/icons:** already served via self-hosted assets or a first-party proxy (PRD §4.4). Those proxy responses are same-origin and can be cached under `journal-images`.
- **External article preview data** (from `/api/*` proxies): excluded from caching per §4 (network-only for all API routes).
- **RSS sources:** feed ingestion runs server-side; no cross-origin fetch from the service worker.

---

## 8. Enabling the service worker

Do not enable until:

- [ ] This document has been reviewed
- [ ] The update notification UI (toast) is implemented
- [ ] The `/offline.html` fallback page is built and matches the design system
- [ ] Quota handling has been tested with a simulated full storage (DevTools → Application → Storage → Simulate quota)
- [ ] All Library routes verified to work offline (shell + localStorage only)
- [ ] A service worker integration test is added to the CI quality gates (§13)
- [ ] The service worker is tested with the "Offline" toggle in DevTools across: Home, one Explainer (cached), one Explainer (uncached), News feed, Library/Saved

Register in `src/index.js` or `app/entry.client.jsx` only after checklist is complete:

```js
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js');
  });
}
```

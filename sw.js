/**
 * CCA-F Study Guide — Service Worker
 * Strategy: Cache-first for all pre-cached assets, network-first for
 * anything else (future updates, external CDN if added later).
 *
 * Bump CACHE_VERSION whenever you push a content update so users
 * automatically get fresh assets.
 */

const CACHE_VERSION = 'ccaf-v1';
const STATIC_CACHE  = `${CACHE_VERSION}-static`;
const RUNTIME_CACHE = `${CACHE_VERSION}-runtime`;

// Every file the app needs to work fully offline.
const PRECACHE_ASSETS = [
  './CCA-F_Study_Guide.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-192-maskable.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  // domain banners
  './img/D1-agentic-architecture.png',
  './img/D2-claude-code-configuration.png',
  './img/D3-Prompt-Engineering.png',
  './img/D4-tool-design.png',
  './img/D5-context-management.png',
  // scenario cards
  './img/scenario-01-customer-support.jpeg',
  './img/scenario-02-code-generation.png',
  './img/scenario-03-multi-agent-research.png',
  './img/scenario-04-developer-productivity.png',
  './img/scenario-05-CICD-pipeline.png',
  './img/scenario-06-data-extraction.png',
  // misc
  './img/certification-badge.png',
  './img/what-exam-actually-rewards-banner.png',
  './img/visual-audit-001.jpeg',
];

// ─── Install ───────────────────────────────────────────────────────────────────
// Open the static cache and fetch every asset we need upfront.
// skipWaiting() so the new SW activates immediately without waiting for old
// tabs to close.
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(cache => {
      return cache.addAll(PRECACHE_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// ─── Activate ─────────────────────────────────────────────────────────────────
// Remove any old cache versions so stale assets don't linger.
self.addEventListener('activate', event => {
  const allowedCaches = [STATIC_CACHE, RUNTIME_CACHE];
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => !allowedCaches.includes(key))
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// ─── Fetch ────────────────────────────────────────────────────────────────────
// Cache-first for everything in our origin (the local file or local server).
// For any same-origin request we:
//   1. Check cache — return immediately if found.
//   2. Otherwise go to network, cache the response, and return it.
// Cross-origin requests (e.g. CDN fonts in the future) fall through to network.

self.addEventListener('fetch', event => {
  const { request } = event;

  // Only handle GET requests.
  if (request.method !== 'GET') return;

  // Only intercept same-origin and local-file requests.
  const url = new URL(request.url);
  const isSameOrigin = url.origin === self.location.origin ||
                       url.protocol === 'file:';
  if (!isSameOrigin) return;

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) {
        // Stale-while-revalidate: return cache immediately, refresh in background.
        refreshCache(request);
        return cached;
      }

      // Not in cache — fetch from network and cache on success.
      return fetchAndCache(request, RUNTIME_CACHE);
    })
  );
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Fetch a request, cache a clone of the response, and return it.
 * Fails silently if the network is unavailable.
 */
function fetchAndCache(request, cacheName) {
  return fetch(request).then(response => {
    if (!response || response.status !== 200 || response.type === 'error') {
      return response;
    }
    const toCache = response.clone();
    caches.open(cacheName).then(cache => cache.put(request, toCache));
    return response;
  }).catch(() => {
    // Network failed — try the static cache as last resort.
    return caches.match(request);
  });
}

/**
 * Background revalidation: fetch the latest version and update the cache.
 * The user already got the cached response; this keeps things fresh for
 * the next visit.
 */
function refreshCache(request) {
  fetch(request).then(response => {
    if (!response || response.status !== 200) return;
    // Put into whichever cache already holds this URL.
    caches.open(STATIC_CACHE).then(cache => {
      cache.match(request).then(existing => {
        if (existing) cache.put(request, response);
      });
    });
  }).catch(() => { /* offline — that's fine */ });
}

// ─── Message handler ──────────────────────────────────────────────────────────
// Allow the page to trigger a manual cache refresh (e.g. "Check for updates"
// button) or to request the current cache version.

self.addEventListener('message', event => {
  if (!event.data) return;

  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  if (event.data.type === 'GET_VERSION') {
    event.ports[0].postMessage({ version: CACHE_VERSION });
  }

  if (event.data.type === 'FORCE_UPDATE') {
    // Delete all caches; next page load will re-fetch everything.
    caches.keys().then(keys =>
      Promise.all(keys.map(k => caches.delete(k)))
    ).then(() => {
      event.ports[0] && event.ports[0].postMessage({ done: true });
    });
  }
});

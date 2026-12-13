// Bump this version whenever publishing changed application files.
const CACHE = 'yasno-v43';
const SCOPE = new URL(self.registration.scope);
const STATIC_FILES = [
  'index.html',
  'privacy.html',
  'manifest.json',
  'moon-times.js',
  'feedback.js',
  'favorites.js',
  'favorites.css',
  'comfort.js',
  'comfort.css',
  'settings-copy.js',
  'settings.js',
  'settings.css',
  'day-details-copy.js',
  'day-details.js',
  'day-details.css',
  'ui-motion.js',
  'ui-motion.css',
  'icon-192.png',
  'icon-512.png'
];
const HTML_FILES = new Set(['index.html', 'privacy.html']);
const STATIC_URLS = STATIC_FILES.map(file => new URL(file, SCOPE).href);
const STATIC_PATHS = new Set(STATIC_URLS.map(url => new URL(url).pathname));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(STATIC_URLS.map(async url => {
      try {
        const response = await fetch(new Request(url, { cache: 'reload' }));
        if (response.ok) await cache.put(canonicalStaticUrl(url), response);
      } catch (error) {
        // Один незагрузившийся файл не должен блокировать установку —
        // fetch-обработчик догрузит его при первом запросе.
      }
    }));
    // Activate naturally once no old clients remain, or immediately on Apply now.
    // Never force a running forecast to restart.
  })());
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    event.waitUntil(self.skipWaiting());
  }
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith('yasno-') && name !== CACHE)
      .map(name => caches.delete(name)));
    await clients.claim();
  })());
});

function isWithinScope(url) {
  return url.origin === SCOPE.origin && url.pathname.startsWith(SCOPE.pathname);
}

function canonicalStaticUrl(request) {
  const url = new URL(typeof request === 'string' ? request : request.url);
  url.search = '';
  url.hash = '';
  return url.href;
}

function cachedStaticResponse(request) {
  return caches.open(CACHE).then(cache => cache.match(canonicalStaticUrl(request)));
}

async function networkFirstHtml(request) {
  try {
    const response = await fetch(request, { cache: 'no-cache' });
    if (response.ok) {
      const cache = await caches.open(CACHE);
      await cache.put(canonicalStaticUrl(request), response.clone());
    }
    if ([502, 503, 504].includes(response.status)) {
      const cached = await cachedStaticResponse(request);
      if (cached) return cached;
    }
    return response;
  } catch (error) {
    const cached = await cachedStaticResponse(request);
    if (cached) return cached;
    throw error;
  }
}

async function cacheFirstAsset(request) {
  const cached = await cachedStaticResponse(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE);
    await cache.put(canonicalStaticUrl(request), response.clone());
  }
  return response;
}

async function navigationWithOfflineFallback(request) {
  try {
    const response = await fetch(request, { cache: 'no-cache' });
    if ([502, 503, 504].includes(response.status)) {
      const cached = await cachedStaticResponse(new URL('index.html', SCOPE).href);
      if (cached) return cached;
    }
    return response;
  } catch (error) {
    const indexUrl = new URL('index.html', SCOPE).href;
    const cached = await cachedStaticResponse(indexUrl);
    if (cached) return cached;
    throw error;
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (!isWithinScope(url)) return;

  if (STATIC_PATHS.has(url.pathname)) {
    const file = url.pathname.slice(SCOPE.pathname.length);
    if (HTML_FILES.has(file)) {
      event.respondWith(networkFirstHtml(request));
    } else {
      event.respondWith(cacheFirstAsset(request));
    }
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(navigationWithOfflineFallback(request));
  }
});
// Keeps the app's pages and files for offline use. Diary data is cached by Firestore, not here.
const CACHE = "app-v2";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

const save = (request, response) => {
  if (response.ok) {
    const copy = response.clone();
    caches.open(CACHE).then((cache) => cache.put(request, copy));
  }
  return response;
};

self.addEventListener("message", (event) => {
  const { page, files = [] } = event.data ?? {};
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      if (page) await cache.add(page).catch(() => {});
      await Promise.all(files.map(async (f) => (await cache.match(f)) || cache.add(f).catch(() => {})));
    }),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    // These file names change with every build, so a cached copy is always right.
    event.respondWith(caches.match(request).then((hit) => hit || fetch(request).then((r) => save(request, r))));
  } else if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((r) => save(request, r))
        .catch(async () => (await caches.match(request, { ignoreVary: true })) || (await caches.match("/start")) || Response.error()),
    );
  }
});

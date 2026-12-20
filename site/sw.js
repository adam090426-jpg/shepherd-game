// مولّد بـ tools/make_pwa.js — ما تعدّله باليد.
const VERSION = '202612201723-0af9a8e5021b';
const CACHE = 'kordofan';
const FILES = ["./","game_data.js","icon-192.png","icon-512.png","icon-maskable-512.png","index.apple-touch-icon.png","index.audio.position.worklet.js","index.audio.worklet.js","index.html","index.icon.png","index.js","index.png","index.wasm","manifest.json"];

self.addEventListener('install', e => {
  // نخزّن الملفات للعب بدون نت. الـ wasm الكبير بيتخزّن بس لو اتغير (نفس الـ ETag ما بنكتبه تاني).
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => refresh(c, new Request(f))))).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function same(a, b) {
  const ea = a.headers.get('etag'), eb = b.headers.get('etag');
  if (ea && eb) return ea === eb;
  const la = a.headers.get('last-modified'), lb = b.headers.get('last-modified');
  return !!(la && lb && la === lb && a.headers.get('content-length') === b.headers.get('content-length'));
}

// الشبكة أولاً (مع إعادة تحقق 304)، ونحدّث الكاش لو الملف اتغير
async function refresh(cache, req) {
  const res = await fetch(req, { cache: 'no-cache' });
  if (res.ok && res.type === 'basic') {
    const old = await cache.match(req, { ignoreSearch: true });
    if (!old || !same(old, res)) await cache.put(req, res.clone());
  }
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => refresh(c, req).catch(async err => {
    const hit = await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await c.match('./') : null);
    if (hit) return hit;
    throw err;
  })));
});

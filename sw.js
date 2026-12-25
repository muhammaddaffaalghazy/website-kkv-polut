// Menyimpan halaman di HP supaya bisa dibuka tanpa sinyal. Jaringan didahulukan, simpanan dipakai kalau gagal.
const NAMA = 'kkv-4', ISI = ['./', 'index.html', 'config.js', 'xlsx.mini.min.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NAMA).then(c => c.addAll(ISI))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== NAMA).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !(u.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  e.respondWith((async () => {
    const c = await caches.open(NAMA), simpan = await c.match(e.request, { ignoreSearch: true });
    const jaring = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; });
    if (!simpan) return jaring;
    return Promise.race([jaring.catch(() => simpan), new Promise(y => setTimeout(() => y(simpan), 3000))]);
  })());
});

// Offline copy for the self-hosted app: network first, saved copy when offline.
const C = 'spelling-press', F = ['./', 'app.css', 'words.json', 'icon.png', 'js/app.js', 'js/engine.js', 'js/platform.js', 'js/dragon.js'];
addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F))));
addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; }).catch(() => caches.match(e.request).then(r => r || Response.error()))); });

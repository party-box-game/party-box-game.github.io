/* Party Box — service worker (generato da tools/build.mjs). Cache versionata: ogni versione ha la sua. */
'use strict';
const PREFIX = "partybox-", CACHE = PREFIX + "1.2.0-57a064b5";
const PRECACHE = ["./","index.html","game.js?v=1.2.0-57a064b5","css/style.css?v=1.2.0-57a064b5","css/mobile.css?v=1.2.0-57a064b5","audio/menu.js","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/icon-512-maskable.png","icons/apple-touch-icon.png","icons/favicon-32.png"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {   // pulizia delle cache delle versioni vecchie (solo le nostre)
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  // solo GET dello stesso sito: WebSocket, signaling, STUN e ogni altro dominio non passano di qui
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (/\/(privacy|terms)\.html$/.test(url.pathname)) return;   // pagine legali: sempre dalla rete (non dipendono dalla versione del gioco)
  if (/\.mp4$/.test(url.pathname)) return;   // video tutorial: dalla rete (letto a pezzi, in cache non funzionerebbe su Safari)
  const isPage = req.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname);
  if (isPage) {   // rete prima (versione nuova appena online), cache se offline; ?room=... usa la stessa pagina
    e.respondWith(fetch(req).then(r => { if (!r.ok) throw new Error('http ' + r.status); const copy = r.clone(); caches.open(CACHE).then(c => c.put('index.html', copy)); return r; })
      .catch(() => caches.match('index.html').then(r => r || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok && r.type === 'basic') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })));
});

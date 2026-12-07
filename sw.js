/* Service worker de Picoleo: funciona sin conexión y se actualiza solo */
const CACHE = 'picoleo-c3';
const ARCHIVOS = [
  './', 'index.html', 'manifest.json', 'css/estilos.css', 'img/logo.png', 'img/picoleo.png', 'img/picoleo-s.png',
  'iconos/icon-192.png', 'iconos/icon-512.png', 'iconos/icon-maskable-512.png',
  'js/lengua.js', 'js/datos-palabras.js', 'js/datos-frases.js', 'js/voz.js', 'js/almacen.js', 'js/ui.js', 'js/motor.js',
  'js/act-fono.js', 'js/act-visual.js', 'js/act-silabas.js', 'js/act-lectura.js', 'js/act-fluidez.js',
  'js/act-compren.js', 'js/act-orto.js', 'js/act-memoria.js', 'js/herramientas.js', 'js/app.js',
  'fuentes/lexend-latin-400-normal.woff2', 'fuentes/lexend-latin-500-normal.woff2', 'fuentes/lexend-latin-700-normal.woff2',
  'fuentes/lexend-latin-800-normal.woff2', 'fuentes/atkinson-hyperlegible-latin-400-normal.woff2',
  'fuentes/atkinson-hyperlegible-latin-700-normal.woff2', 'fuentes/playwrite-es-latin-400-normal.woff2'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.includes('translate.google')) return; // la voz en línea nunca se guarda
  if (url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com')) {
    e.respondWith(caches.open(CACHE + '-fuentes').then(async c => {
      const guardada = await c.match(req);
      const red = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => guardada);
      return guardada || red;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  // Red primero (para recibir actualizaciones) y, sin conexión, la copia guardada
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(r => {
    if (r && r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
    return r;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});

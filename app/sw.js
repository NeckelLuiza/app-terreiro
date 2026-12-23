// Guarda as telas do app no celular para abrir rápido. Os dados da casa nunca passam por aqui.
// Busca sempre a versão nova quando há internet; usa a guardada só se a rede falhar.
const CACHE = 'terreiro-1';
const ARQUIVOS = ['./', 'app.css', 'app.js', 'banco.js', 'demo.js', 'config.js', 'manifest.webmanifest',
  'vendor/supabase.js', 'vendor/inter.woff2', 'vendor/lora.woff2', 'vendor/lora-italic.woff2', 'icones/icone-192.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // a página é guardada sem o "?c=código" do link pessoal
  const chave = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(chave, copia))); }
    return r;
  }).catch(() => caches.match(chave).then(r => r || Response.error())));
});

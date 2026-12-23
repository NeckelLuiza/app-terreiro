// Guarda as telas do app no celular para abrir mesmo com internet ruim. Os dados da casa nunca passam por aqui.
// Busca sempre a versão nova quando há internet; usa a guardada só se a rede falhar.
const CACHE = 'terreiro-2';

self.addEventListener('install', (evento) =>
  evento.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const pagina = await fetch('./', { cache: 'no-store' });
      const html = await pagina.clone().text();
      await cache.put('./', pagina);
      const arquivos = [...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map((achado) => achado[1]);
      await cache.addAll(arquivos);
      await self.skipWaiting();
    })(),
  ),
);

self.addEventListener('activate', (evento) =>
  evento.waitUntil(
    (async () => {
      const antigos = (await caches.keys()).filter((nome) => nome !== CACHE);
      await Promise.all(antigos.map((nome) => caches.delete(nome)));
      await self.clients.claim();
    })(),
  ),
);

self.addEventListener('fetch', (evento) => {
  const pedido = evento.request;
  if (pedido.method !== 'GET' || new URL(pedido.url).origin !== location.origin) return;
  // a página é guardada sem o "?c=código" do link pessoal
  const chave = pedido.mode === 'navigate' ? './' : pedido;
  evento.respondWith(
    fetch(pedido)
      .then((resposta) => {
        if (resposta.ok) {
          const copia = resposta.clone();
          evento.waitUntil(caches.open(CACHE).then((cache) => cache.put(chave, copia)));
        }
        return resposta;
      })
      .catch(async () => (await caches.match(chave)) ?? Response.error()),
  );
});

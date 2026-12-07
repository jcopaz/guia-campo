// Guarda a página no aparelho: abre sem internet e se atualiza quando há rede.
const C = "guia-campo";
self.addEventListener("install", e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(["./", "manifest.webmanifest", "icone-192.png", "icone-512.png"])));
  self.skipWaiting();
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C), guardado = await c.match(r, {ignoreSearch: true});
    const rede = fetch(r).then(x => { if (x.ok) c.put(r, x.clone()); return x; });
    if (!guardado) return rede;
    // sinal fraco no trecho: espera a rede só 3 s e usa o que está guardado
    return Promise.race([rede, new Promise(ok => setTimeout(ok, 3000))]).then(x => x && x.ok ? x : guardado, () => guardado);
  })());
});

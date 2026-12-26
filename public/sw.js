// Service worker do portal: deixa o site instalável como app e abre mesmo com a internet ruim.
//
// - Páginas, estilos, scripts, fontes e jogos: tenta a rede primeiro (para sempre pegar a versão nova)
//   e, se ela falhar, usa a cópia guardada.
// - /api e /ws nunca são guardados (conta, ranking e multiplayer precisam estar sempre atualizados).
// Para forçar todo mundo a baixar tudo de novo, troque o número da versão.

const CACHE_NAME = "fliperama-v1";
const SHELL = ["./", "./index.html", "./styles.css", "./manifest.webmanifest", "./favicon.svg", "./icons/icon-192.png", "./jogos/catalogo.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/ws/")) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached ?? (request.mode === "navigate" ? caches.match("./index.html") : Response.error()))),
  );
});

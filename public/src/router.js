// Rotas pelo "#" do endereço (#/, #/jogo/arena-arcana, #/perfil...). Funciona em qualquer
// hospedagem, até sem servidor, porque o navegador nunca pede essas páginas ao servidor.

export function createRouter(routes, onRoute) {
  const resolveRoute = () => {
    const hash = location.hash.replace(/^#/, "") || "/";
    const [path, queryString = ""] = hash.split("?");
    const query = Object.fromEntries(new URLSearchParams(queryString));
    for (const route of routes) {
      const match = route.pattern.exec(path);
      if (match) return onRoute({ route, parameters: match.groups ?? {}, query, path });
    }
    return onRoute({ route: null, parameters: {}, query, path });
  };
  window.addEventListener("hashchange", resolveRoute);
  return { start: resolveRoute, refresh: resolveRoute };
}

export function navigate(path) {
  if (location.hash === `#${path}`) window.dispatchEvent(new HashChangeEvent("hashchange"));
  else location.hash = path;
}

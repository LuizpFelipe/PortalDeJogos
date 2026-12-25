// Página inicial: jogo em destaque, "continue jogando", favoritos e a vitrine com filtros.

import { escapeHtml, gameCardHtml, comingSoonCardHtml, adSlotHtml, pixelIcon } from "../components/common.js";
import { matchesSearch } from "../services/catalog.js";
import { recentGames } from "../services/accountService.js";
import { navigate } from "../router.js";

export function renderHome({ root, catalog, account, query }) {
  const search = query.busca ?? "";
  const selectedCategory = query.categoria ?? "";
  const featured = catalog.featuredGame();
  const cardOptions = (game) => ({ categoryName: catalog.categoryName, isFavorite: account.isFavorite(game.id) });

  const filtered = catalog.games.filter((game) =>
    (!selectedCategory || game.categories.includes(selectedCategory)) && matchesSearch(game, search, catalog.categoryName));
  const recent = recentGames.list().map(catalog.findGame).filter(Boolean);
  const favorites = (account.profile?.favorites ?? []).map(catalog.findGame).filter(Boolean);
  const isFiltering = Boolean(search || selectedCategory);

  const chip = (categoryId, label) => {
    const target = categoryId ? `#/?categoria=${encodeURIComponent(categoryId)}` : "#/";
    return `<a class="chip ${selectedCategory === categoryId ? "active" : ""}" href="${target}">${escapeHtml(label)}</a>`;
  };

  root.innerHTML = `
    ${featured && !isFiltering ? `
      <section class="hero" style="--accent: ${escapeHtml(featured.accent ?? "#f2c84b")}">
        <img class="hero-backdrop" src="${escapeHtml(featured.cover)}" alt="">
        <a class="hero-cover" href="#/jogo/${encodeURIComponent(featured.id)}"><img src="${escapeHtml(featured.cover)}" alt="Tela do ${escapeHtml(featured.title)}" width="640" height="360"></a>
        <div class="hero-text">
          <span class="hero-label">${pixelIcon("star")} Em destaque</span>
          <h1>${escapeHtml(featured.title)}</h1>
          <p>${escapeHtml(featured.tagline)}</p>
          <div class="hero-tags">${featured.categories.map((categoryId) => `<span class="tag">${escapeHtml(catalog.categoryName(categoryId))}</span>`).join("")}
            ${(featured.devices ?? []).includes("celular") ? '<span class="tag">PC e celular</span>' : ""}</div>
          <a class="pixel-button primary big" href="#/jogo/${encodeURIComponent(featured.id)}">${pixelIcon("play")} Jogar agora</a>
        </div>
      </section>` : ""}

    ${recent.length && !isFiltering ? `
      <section class="shelf">
        <h2 class="section-title">Continue jogando</h2>
        <div class="game-row">${recent.map((game) => gameCardHtml(game, { ...cardOptions(game), size: "small" })).join("")}</div>
      </section>` : ""}

    ${favorites.length && !isFiltering ? `
      <section class="shelf">
        <h2 class="section-title">${pixelIcon("star")} Seus favoritos</h2>
        <div class="game-row">${favorites.map((game) => gameCardHtml(game, { ...cardOptions(game), size: "small" })).join("")}</div>
      </section>` : ""}

    ${adSlotHtml("inicio-meio")}

    <section class="shelf" id="todos">
      <div class="shelf-header">
        <h2 class="section-title">${search ? `Resultados para “${escapeHtml(search)}”` : selectedCategory ? escapeHtml(catalog.categoryName(selectedCategory)) : "Todos os jogos"}</h2>
        <span class="shelf-count">${filtered.length} ${filtered.length === 1 ? "jogo" : "jogos"}</span>
      </div>
      <nav class="chips" aria-label="Categorias">${chip("", "Todos")}${catalog.usedCategories().map((category) => chip(category.id, category.name)).join("")}</nav>
      <div class="game-grid">
        ${filtered.map((game) => gameCardHtml(game, cardOptions(game))).join("")}
        ${!isFiltering ? comingSoonCardHtml() : ""}
      </div>
      ${filtered.length === 0 ? `<div class="empty-state"><p>Nenhum jogo encontrado${search ? ` para “${escapeHtml(search)}”` : ""}.</p><a class="pixel-button" href="#/">Ver todos os jogos</a></div>` : ""}
    </section>`;

  if (isFiltering) root.querySelector("#todos")?.scrollIntoView({ block: "start" });
  // a busca do topo mostra o texto atual
  const searchInput = document.getElementById("search-input");
  if (searchInput && document.activeElement !== searchInput) searchInput.value = search;
  root.querySelector(".hero-backdrop")?.addEventListener("error", (event) => event.target.remove());
  return () => {};
}

export function searchFromHeader(text) {
  const trimmed = text.trim();
  navigate(trimmed ? `/?busca=${encodeURIComponent(trimmed)}` : "/");
}

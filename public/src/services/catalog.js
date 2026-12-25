// Catálogo de jogos (public/jogos/catalogo.json): tudo que o site sabe sobre cada jogo.

export async function loadCatalog() {
  const response = await fetch("jogos/catalogo.json", { cache: "no-cache" });
  if (!response.ok) throw new Error("Não consegui carregar a lista de jogos.");
  const data = await response.json();
  const categoryNames = Object.fromEntries(data.categories.map((category) => [category.id, category.name]));
  return {
    games: data.games,
    categories: data.categories,
    findGame: (gameId) => data.games.find((game) => game.id === gameId) ?? null,
    categoryName: (categoryId) => categoryNames[categoryId] ?? categoryId,
    /** Só as categorias que têm pelo menos um jogo, para não mostrar filtro vazio. */
    usedCategories: () => data.categories.filter((category) => data.games.some((game) => game.categories.includes(category.id))),
    featuredGame: () => data.games.find((game) => game.featured) ?? data.games[0] ?? null,
  };
}

/** Busca sem diferenciar maiúsculas nem acentos. */
export function normalizeForSearch(text) {
  return String(text).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function matchesSearch(game, query, categoryName) {
  if (!query) return true;
  const haystack = normalizeForSearch([game.title, game.tagline, ...game.categories.map(categoryName)].join(" "));
  return normalizeForSearch(query).split(/\s+/).filter(Boolean).every((word) => haystack.includes(word));
}

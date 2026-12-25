// Pedaços pequenos usados em várias páginas.

import { ADS_ENABLED, SHOW_AD_PLACEHOLDERS } from "../config.js";

export const escapeHtml = (text) => String(text ?? "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);

export const formatNumber = (value) => (value === null || value === undefined ? "—" : Number(value).toLocaleString("pt-BR"));

export function formatStat(value, format) {
  if (value === null || value === undefined) return "—";
  if (format === "placement") return `#${value}`;
  return formatNumber(value);
}

export function formatMemberSince(isoDate) {
  try {
    return new Date(isoDate).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  } catch {
    return "";
  }
}

/** Cartão de jogo da vitrine. */
export function gameCardHtml(game, { categoryName, isFavorite = false, size = "" } = {}) {
  const badges = (game.badges ?? []).map((badge) => `<span class="badge">${escapeHtml(badge)}</span>`).join("");
  return `
    <a class="game-card ${size}" href="#/jogo/${encodeURIComponent(game.id)}" style="--accent: ${escapeHtml(game.accent ?? "#f2c84b")}">
      <span class="game-card-cover"><img src="${escapeHtml(game.cover)}" alt="" loading="lazy" width="640" height="360"></span>
      <span class="game-card-badges">${badges}${isFavorite ? '<span class="badge favorite" title="Favorito">★</span>' : ""}</span>
      <span class="game-card-body">
        <span class="game-card-title">${escapeHtml(game.title)}</span>
        <span class="game-card-tags">${game.categories.slice(0, 3).map((categoryId) => escapeHtml(categoryName(categoryId))).join(" · ")}</span>
      </span>
      <span class="game-card-play" aria-hidden="true">▶</span>
    </a>`;
}

/** Cartão honesto de "mais jogos chegando" (não finge que existe um jogo). */
export function comingSoonCardHtml() {
  return `
    <div class="game-card coming-soon" aria-label="Mais jogos em breve">
      <span class="coming-soon-icon" aria-hidden="true">${pixelIcon("plus")}</span>
      <span class="game-card-title">Mais jogos em breve</span>
      <span class="game-card-tags">Novos jogos entram aqui</span>
    </div>`;
}

/** Espaço reservado para anúncio: só aparece com anúncios ligados ou com ?anuncios=1. */
export function adSlotHtml(slotName, shape = "wide") {
  if (!ADS_ENABLED && !SHOW_AD_PLACEHOLDERS) return "";
  return `<aside class="ad-slot ${shape}" data-ad-slot="${escapeHtml(slotName)}"><span>Espaço de anúncio · ${escapeHtml(slotName)}</span></aside>`;
}

/** Avatar em pixel art gerado a partir do nome (sempre o mesmo para o mesmo nome). */
export function drawAvatar(canvas, username) {
  const size = 8, context = canvas.getContext("2d");
  canvas.width = size;
  canvas.height = size;
  let hash = 2166136261;
  for (const character of username.toLowerCase()) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619) >>> 0;
  const palettes = [["#f2c84b", "#b8862a"], ["#5fd8f0", "#2a8aa8"], ["#9be36a", "#4a9a3a"], ["#ff7a5c", "#b8432a"], ["#c08cff", "#7a4ab8"], ["#ff9ad5", "#b8507f"]];
  const [light, dark] = palettes[hash % palettes.length];
  context.fillStyle = "#1c1630";
  context.fillRect(0, 0, size, size);
  for (let y = 1; y < size - 1; y++) for (let x = 1; x < size / 2; x++) {
    hash = Math.imul(hash ^ (x * 31 + y * 7), 2654435761) >>> 0;
    if (hash % 100 < 55) {
      context.fillStyle = y > 4 ? dark : light;
      context.fillRect(x, y, 1, 1);
      context.fillRect(size - 1 - x, y, 1, 1);
    }
  }
}

/** Ícones pequenos desenhados como grade de pixels (SVG). */
const ICONS = {
  plus: ["..XX..", "..XX..", "XXXXXX", "XXXXXX", "..XX..", "..XX.."],
  star: ["...X...", "..XXX..", "XXXXXXX", ".XXXXX.", "..XXX..", ".XX.XX.", "XX...XX"],
  play: ["X...", "XX..", "XXX.", "XXXX", "XXX.", "XX..", "X..."],
  full: ["XX.XX", "X...X", ".....", "X...X", "XX.XX"],
  trophy: ["XXXXX", "XXXXX", ".XXX.", "..X..", ".XXX."],
  user: [".XXX.", ".XXX.", ".....", "XXXXX", "XXXXX"],
  search: [".XXX..", "X...X.", "X...X.", ".XXX..", "....X.", ".....X"],
  joystick: ["..XX....", "..XX....", "...X....", "...X....", "XXXXXXXX", "X.XX..XX", "XXXXXXXX", "........"],
  reload: [".XXXX", "X...X", "X....", "X...X", ".XXX."],
  share: ["...XX", "XXXXX", "X..XX", "X....", "XXXX."],
};
export function pixelIcon(name) {
  const rows = ICONS[name];
  const width = rows[0].length, height = rows.length;
  const rects = rows.flatMap((row, y) => [...row].map((cell, x) => (cell === "X" ? `<rect x="${x}" y="${y}" width="1" height="1"/>` : ""))).join("");
  return `<svg class="pixel-icon" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">${rects}</svg>`;
}

/** Aviso rápido no canto da tela. */
export function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("visible");
  void toast.offsetWidth;
  toast.classList.add("visible");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("visible"), 2600);
}

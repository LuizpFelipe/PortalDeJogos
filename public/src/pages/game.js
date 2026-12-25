// Página de um jogo: o jogo no centro (carrega só ao clicar em Jogar), ranking e desempenho
// ao lado, descrição, controles e outros jogos embaixo.

import { escapeHtml, formatStat, gameCardHtml, comingSoonCardHtml, adSlotHtml, pixelIcon, showToast } from "../components/common.js";
import { recentGames } from "../services/accountService.js";

const REFRESH_SECONDS = 20;
const isTouchDevice = () => matchMedia("(pointer: coarse)").matches;

export function renderGame({ root, catalog, account, loginDialog, parameters }) {
  const game = catalog.findGame(parameters.gameId);
  if (!game) {
    root.innerHTML = `<section class="empty-state page-message"><h1>Jogo não encontrado</h1><p>Esse jogo não existe ou saiu do site.</p><a class="pixel-button primary" href="#/">Voltar ao início</a></section>`;
    return () => {};
  }
  document.title = `${game.title} · ${document.title.split(" · ").pop()}`;
  const others = catalog.games.filter((other) => other.id !== game.id);
  const firstCategory = game.categories[0];

  root.innerHTML = `
    <nav class="breadcrumb" aria-label="Você está em">
      <a href="#/">Início</a> <span>›</span>
      ${firstCategory ? `<a href="#/?categoria=${encodeURIComponent(firstCategory)}">${escapeHtml(catalog.categoryName(firstCategory))}</a> <span>›</span>` : ""}
      <span aria-current="page">${escapeHtml(game.title)}</span>
    </nav>

    <div class="game-title-row" style="--accent: ${escapeHtml(game.accent ?? "#f2c84b")}">
      <div>
        <h1>${escapeHtml(game.title)} ${(game.badges ?? []).map((badge) => `<span class="badge">${escapeHtml(badge)}</span>`).join("")}</h1>
        <p class="game-tagline">${escapeHtml(game.tagline)}</p>
      </div>
      <div class="game-actions">
        <button class="pixel-button" id="favorite-button" type="button"></button>
        <button class="pixel-button" id="share-button" type="button" title="Copiar o link do jogo">${pixelIcon("share")} Compartilhar</button>
      </div>
    </div>

    <div class="game-layout">
      <div class="game-main">
        <div class="game-stage" id="game-stage">
          <img class="game-stage-cover" src="${escapeHtml(game.cover)}" alt="">
          <div class="game-stage-overlay">
            <button class="play-button" id="play-button" type="button">${pixelIcon("play")} Jogar</button>
            <span class="game-stage-hint">${isTouchDevice() ? "Vire o celular de lado para jogar" : "Grátis, direto no navegador"}</span>
          </div>
        </div>
        <div class="game-toolbar">
          <span class="game-toolbar-info">${account.isLoggedIn ? `Jogando como <b>${escapeHtml(account.profile.username)}</b>: suas partidas são salvas` : "Jogando como convidado"}</span>
          <button class="pixel-button small" id="reload-button" type="button" hidden>${pixelIcon("reload")} Recomeçar</button>
          <button class="pixel-button small" id="fullscreen-button" type="button">${pixelIcon("full")} Tela cheia</button>
        </div>
      </div>

      <aside class="game-side">
        ${game.hasRanking ? `
          <section class="panel">
            <h2 class="panel-title">${pixelIcon("trophy")} Ranking</h2>
            <div id="ranking"><p class="muted">Carregando…</p></div>
          </section>
          <section class="panel">
            <h2 class="panel-title">${pixelIcon("user")} Seu desempenho</h2>
            <div id="my-stats"></div>
          </section>` : ""}
        ${adSlotHtml("jogo-lateral", "box")}
      </aside>
    </div>

    <div class="game-details">
      <section class="panel">
        <h2 class="panel-title">Sobre o jogo</h2>
        <p>${escapeHtml(game.description)}</p>
        <div class="hero-tags">${game.categories.map((categoryId) => `<a class="tag" href="#/?categoria=${encodeURIComponent(categoryId)}">${escapeHtml(catalog.categoryName(categoryId))}</a>`).join("")}</div>
      </section>
      <section class="panel">
        <h2 class="panel-title">Controles</h2>
        <div class="controls-columns">
          ${game.controls?.desktop ? `<div><h3>No PC</h3><ul>${game.controls.desktop.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul></div>` : ""}
          ${game.controls?.touch ? `<div><h3>No celular</h3><ul>${game.controls.touch.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul></div>` : ""}
        </div>
      </section>
    </div>

    <section class="shelf">
      <h2 class="section-title">Outros jogos</h2>
      <div class="game-grid">
        ${others.map((other) => gameCardHtml(other, { categoryName: catalog.categoryName, isFavorite: account.isFavorite(other.id) })).join("")}
        ${comingSoonCardHtml()}
      </div>
    </section>`;

  const stage = root.querySelector("#game-stage");
  const favoriteButton = root.querySelector("#favorite-button");
  const reloadButton = root.querySelector("#reload-button");
  let frame = null;

  function startGame() {
    if (frame) return;
    recentGames.add(game.id);
    frame = document.createElement("iframe");
    frame.className = "game-frame";
    frame.title = game.title;
    frame.src = `${game.path}?portal=1`;
    frame.allow = "fullscreen; autoplay; gamepad";
    frame.setAttribute("allowfullscreen", "");
    frame.addEventListener("load", () => { frame.focus(); frame.contentWindow?.focus(); });
    stage.classList.add("playing");
    stage.append(frame);
    reloadButton.hidden = false;
    // no celular o jogo já abre em tela cheia e deitado
    if (isTouchDevice()) enterFullscreen();
  }

  async function enterFullscreen() {
    try {
      if (!document.fullscreenElement) await stage.requestFullscreen?.();
      await screen.orientation?.lock?.("landscape");
    } catch { /* o navegador recusou: segue sem tela cheia */ }
    frame?.focus();
  }

  function renderFavorite() {
    const isFavorite = account.isFavorite(game.id);
    favoriteButton.innerHTML = `${pixelIcon("star")} ${isFavorite ? "Favorito" : "Favoritar"}`;
    favoriteButton.classList.toggle("active", isFavorite);
    favoriteButton.hidden = !account.serverAvailable;
  }

  async function renderRanking() {
    const rankingRoot = root.querySelector("#ranking");
    if (!rankingRoot) return;
    if (!account.serverAvailable) { rankingRoot.innerHTML = `<p class="muted">O ranking aparece quando o servidor está no ar.</p>`; return; }
    const players = await account.leaderboard(game.id);
    if (!root.isConnected || !rankingRoot.isConnected) return;
    const columns = game.ranking?.columns ?? [];
    const myName = account.profile?.username;
    rankingRoot.innerHTML = players.length
      ? `<table class="ranking-table"><thead><tr><th>#</th><th>Jogador</th>${columns.map((column) => `<th>${escapeHtml(column.label)}</th>`).join("")}</tr></thead>
         <tbody>${players.map((player, index) => `<tr class="${player.username === myName ? "you" : ""}"><td class="position p${index + 1}">${index + 1}</td><td class="player">${escapeHtml(player.username)}</td>${columns.map((column) => `<td>${formatStat(player[column.key])}</td>`).join("")}</tr>`).join("")}</tbody></table>`
      : `<p class="muted">Ninguém pontuou ainda. Seja o primeiro!</p>`;
  }

  function renderMyStats() {
    const statsRoot = root.querySelector("#my-stats");
    if (!statsRoot) return;
    if (!account.serverAvailable) { statsRoot.innerHTML = `<p class="muted">Indisponível com o servidor fora do ar.</p>`; return; }
    if (!account.isLoggedIn) {
      statsRoot.innerHTML = `<p class="muted">Entre na sua conta para salvar partidas e aparecer no ranking.</p>
        <div class="button-row"><button class="pixel-button primary small" data-open-login="register">Criar conta</button><button class="pixel-button small" data-open-login="login">Entrar</button></div>`;
      for (const button of statsRoot.querySelectorAll("[data-open-login]")) button.addEventListener("click", () => loginDialog.open(button.dataset.openLogin));
      return;
    }
    const stats = account.gameStats(game.id);
    statsRoot.innerHTML = stats
      ? `<dl class="stat-grid">${(game.profileStats ?? []).map((stat) => `<div><dt>${escapeHtml(stat.label)}</dt><dd>${formatStat(stats[stat.key], stat.format)}</dd></div>`).join("")}</dl>`
      : `<p class="muted">Você ainda não terminou nenhuma partida. Jogue uma!</p>`;
  }

  function renderToolbarInfo() {
    root.querySelector(".game-toolbar-info").innerHTML = account.isLoggedIn
      ? `Jogando como <b>${escapeHtml(account.profile.username)}</b>: suas partidas são salvas`
      : "Jogando como convidado";
  }

  function refreshAll() {
    renderFavorite();
    renderMyStats();
    renderToolbarInfo();
    renderRanking();
  }

  root.querySelector("#play-button").addEventListener("click", startGame);
  root.querySelector("#fullscreen-button").addEventListener("click", () => { startGame(); enterFullscreen(); });
  reloadButton.addEventListener("click", () => { if (frame) { frame.src = frame.src; } });
  root.querySelector("#share-button").addEventListener("click", async () => {
    const link = `${location.origin}${location.pathname}#/jogo/${game.id}`;
    try {
      if (navigator.share && isTouchDevice()) await navigator.share({ title: game.title, url: link });
      else { await navigator.clipboard.writeText(link); showToast("Link copiado!"); }
    } catch { /* cancelou */ }
  });
  favoriteButton.addEventListener("click", async () => {
    if (!account.isLoggedIn) { loginDialog.open("login"); return; }
    const willBeFavorite = !account.isFavorite(game.id);
    try {
      await account.setFavorite(game.id, willBeFavorite);
      showToast(willBeFavorite ? "Adicionado aos favoritos" : "Removido dos favoritos");
    } catch (error) {
      showToast(error.message);
    }
  });

  refreshAll();
  const stopListening = account.onChange(refreshAll);
  // o jogo salva as partidas direto no servidor: o ranking e o desempenho são atualizados de tempos em tempos
  const timer = setInterval(async () => {
    if (document.hidden || !account.serverAvailable) return;
    if (account.isLoggedIn) await account.refreshProfile();
    else renderRanking();
  }, REFRESH_SECONDS * 1000);

  return () => {
    clearInterval(timer);
    stopListening();
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  };
}

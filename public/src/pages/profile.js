// Perfil: nome, desde quando é membro, desempenho em cada jogo e favoritos.

import { escapeHtml, formatStat, formatMemberSince, gameCardHtml, drawAvatar, pixelIcon } from "../components/common.js";

export function renderProfile({ root, catalog, account, loginDialog }) {
  const render = () => {
    if (!account.serverAvailable) {
      root.innerHTML = `<section class="empty-state page-message"><h1>Perfil</h1><p>O servidor está fora do ar agora. Você ainda pode jogar como convidado.</p><a class="pixel-button primary" href="#/">Ver os jogos</a></section>`;
      return;
    }
    if (!account.isLoggedIn) {
      root.innerHTML = `<section class="empty-state page-message"><h1>Sua conta</h1>
        <p>Com uma conta suas partidas ficam salvas, você aparece nos rankings e pode favoritar jogos. Só precisa de um apelido e uma senha.</p>
        <div class="button-row center"><button class="pixel-button primary" data-open-login="register">Criar conta</button><button class="pixel-button" data-open-login="login">Entrar</button></div></section>`;
      for (const button of root.querySelectorAll("[data-open-login]")) button.addEventListener("click", () => loginDialog.open(button.dataset.openLogin));
      return;
    }
    const profile = account.profile;
    const playedGames = catalog.games.filter((game) => profile.games?.[game.id]);
    const favorites = (profile.favorites ?? []).map(catalog.findGame).filter(Boolean);
    root.innerHTML = `
      <section class="profile-header panel">
        <canvas class="avatar big" id="profile-avatar" aria-hidden="true"></canvas>
        <div>
          <h1>${escapeHtml(profile.username)}</h1>
          <p class="muted">Membro desde ${escapeHtml(formatMemberSince(profile.createdAt))} · ${playedGames.length} ${playedGames.length === 1 ? "jogo jogado" : "jogos jogados"}</p>
        </div>
        <button class="pixel-button" id="logout-button" type="button">Sair da conta</button>
      </section>

      <section class="shelf">
        <h2 class="section-title">${pixelIcon("trophy")} Desempenho por jogo</h2>
        ${playedGames.length ? `<div class="stats-cards">${playedGames.map((game) => {
          const stats = profile.games[game.id];
          return `<a class="stats-card panel" href="#/jogo/${encodeURIComponent(game.id)}" style="--accent: ${escapeHtml(game.accent ?? "#f2c84b")}">
            <img src="${escapeHtml(game.cover)}" alt="" width="640" height="360">
            <div><h3>${escapeHtml(game.title)}</h3>
            <dl class="stat-grid">${(game.profileStats ?? []).map((stat) => `<div><dt>${escapeHtml(stat.label)}</dt><dd>${formatStat(stats[stat.key], stat.format)}</dd></div>`).join("")}</dl></div>
          </a>`;
        }).join("")}</div>` : `<p class="muted">Você ainda não terminou nenhuma partida com a conta. <a href="#/">Escolha um jogo</a>.</p>`}
      </section>

      <section class="shelf">
        <h2 class="section-title">${pixelIcon("star")} Favoritos</h2>
        ${favorites.length ? `<div class="game-grid">${favorites.map((game) => gameCardHtml(game, { categoryName: catalog.categoryName, isFavorite: true })).join("")}</div>`
          : `<p class="muted">Nenhum favorito ainda. Na página de um jogo, clique em “Favoritar”.</p>`}
      </section>`;
    drawAvatar(root.querySelector("#profile-avatar"), profile.username);
    root.querySelector("#logout-button").addEventListener("click", () => account.logout());
  };
  render();
  return account.onChange(render);
}

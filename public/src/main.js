// Liga tudo: carrega o catálogo, a conta, o topo do site e troca de página conforme o endereço.

import { SITE_NAME, SITE_TAGLINE } from "./config.js";
import { AccountService } from "./services/accountService.js";
import { loadCatalog } from "./services/catalog.js";
import { createRouter } from "./router.js";
import { LoginDialog } from "./components/loginDialog.js";
import { escapeHtml, drawAvatar, showToast } from "./components/common.js";
import { renderHome, searchFromHeader } from "./pages/home.js";
import { renderGame } from "./pages/game.js";
import { renderProfile } from "./pages/profile.js";
import { renderPrivacy } from "./pages/privacy.js";

const root = document.getElementById("app");
const account = new AccountService();
const loginDialog = new LoginDialog(document.getElementById("login-dialog"), account, {
  onSuccess: (mode) => showToast(mode === "register" ? `Conta criada! Bem-vindo, ${account.profile.username}.` : `Olá, ${account.profile.username}!`),
});

for (const element of document.querySelectorAll("[data-site-name]")) element.textContent = SITE_NAME;
document.title = `${SITE_NAME} · ${SITE_TAGLINE}`;

/** Canto da conta no topo do site. */
function renderAccountArea() {
  const area = document.getElementById("account-area");
  if (!account.serverAvailable) {
    area.innerHTML = `<span class="account-offline" title="O servidor não respondeu">Convidado</span>`;
    return;
  }
  if (!account.isLoggedIn) {
    area.innerHTML = `<button class="pixel-button small" data-open-login="login">Entrar</button><button class="pixel-button primary small" data-open-login="register">Criar conta</button>`;
    for (const button of area.querySelectorAll("[data-open-login]")) button.addEventListener("click", () => loginDialog.open(button.dataset.openLogin));
    return;
  }
  area.innerHTML = `<a class="account-chip" href="#/perfil" title="Seu perfil"><canvas class="avatar" aria-hidden="true"></canvas><span>${escapeHtml(account.profile.username)}</span></a>`;
  drawAvatar(area.querySelector("canvas"), account.profile.username);
}

const searchForm = document.getElementById("search-form");
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  searchFromHeader(document.getElementById("search-input").value);
});

let catalog = null, cleanupPage = () => {};
const routes = [
  { pattern: /^\/$/, render: renderHome, name: "inicio" },
  { pattern: /^\/jogo\/(?<gameId>[a-z0-9-]{1,40})$/, render: renderGame, name: "jogo" },
  { pattern: /^\/perfil$/, render: renderProfile, name: "perfil" },
  { pattern: /^\/privacidade$/, render: renderPrivacy, name: "privacidade" },
];

const router = createRouter(routes, ({ route, parameters, query }) => {
  cleanupPage();
  cleanupPage = () => {};
  document.title = `${SITE_NAME} · ${SITE_TAGLINE}`;
  for (const link of document.querySelectorAll("[data-nav]")) link.classList.toggle("active", link.dataset.nav === route?.name);
  if (!route) {
    root.innerHTML = `<section class="empty-state page-message"><h1>Página não encontrada</h1><a class="pixel-button primary" href="#/">Voltar ao início</a></section>`;
    return;
  }
  const result = route.render({ root, catalog, account, loginDialog, parameters, query });
  if (typeof result === "function") cleanupPage = result;
  window.scrollTo({ top: 0 });
});

account.onChange(renderAccountArea);
// a página inicial muda quando entra/sai da conta (favoritos); as outras cuidam de si
account.onChange(() => { if ((location.hash.replace(/^#/, "") || "/").split("?")[0] === "/") router.refresh(); });

try {
  catalog = await loadCatalog();
  await account.start();
  router.start();
} catch (error) {
  root.innerHTML = `<section class="empty-state page-message"><h1>Ops!</h1><p>${escapeHtml(error.message)}</p><button class="pixel-button primary" onclick="location.reload()">Tentar de novo</button></section>`;
}

// Conta única do portal: entrar, criar conta, favoritos, ranking por jogo.
// O token fica guardado como "portal-token", o mesmo nome que os jogos usam quando rodam
// dentro do portal; por isso entrar no site já vale para os jogos e vice-versa.

const TOKEN_STORAGE_KEY = "portal-token";
const RECENT_STORAGE_KEY = "portal-recent";
const MAXIMUM_RECENT = 8;
const HEALTH_TIMEOUT_MILLISECONDS = 2500;

export function readStorage(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
export function writeStorage(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch { /* sem armazenamento: vale só nesta aba */ }
}

export class AccountService {
  constructor() {
    this.serverAvailable = false;
    this.token = readStorage(TOKEN_STORAGE_KEY);
    this.profile = null;
    this.listeners = new Set();
    // entrou ou saiu dentro de um jogo ou em outra aba
    window.addEventListener("storage", (event) => {
      if (event.key !== TOKEN_STORAGE_KEY || !this.serverAvailable) return;
      this.token = event.newValue;
      this.refreshProfile();
    });
  }

  onChange(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    for (const listener of this.listeners) listener(this);
  }

  get isLoggedIn() {
    return Boolean(this.profile);
  }

  async request(method, path, body) {
    const response = await fetch(path, {
      method,
      headers: { "Content-Type": "application/json", ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.error ?? "Não foi possível falar com o servidor.");
      error.status = response.status;
      throw error;
    }
    return data;
  }

  /** Descobre se o servidor está no ar e, se houver token salvo, recupera a conta. */
  async start() {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), HEALTH_TIMEOUT_MILLISECONDS);
      const response = await fetch("/api/health", { signal: controller.signal });
      clearTimeout(timer);
      this.serverAvailable = response.ok && (await response.json()).ok === true;
    } catch {
      this.serverAvailable = false;
    }
    if (this.serverAvailable && this.token) await this.refreshProfile();
    else this.notify();
  }

  async refreshProfile() {
    if (!this.token) {
      this.profile = null;
    } else {
      try {
        this.profile = (await this.request("GET", "/api/me")).profile;
      } catch (error) {
        if (error.status === 401) { this.setToken(null); this.profile = null; }
      }
    }
    this.notify();
  }

  setToken(token) {
    this.token = token;
    writeStorage(TOKEN_STORAGE_KEY, token);
  }

  async register(username, password) {
    const data = await this.request("POST", "/api/auth/register", { username, password });
    this.setToken(data.token);
    this.profile = data.profile;
    this.notify();
  }

  async login(username, password) {
    const data = await this.request("POST", "/api/auth/login", { username, password });
    this.setToken(data.token);
    this.profile = data.profile;
    this.notify();
  }

  logout() {
    this.setToken(null);
    this.profile = null;
    this.notify();
  }

  isFavorite(gameId) {
    return Boolean(this.profile?.favorites?.includes(gameId));
  }

  async setFavorite(gameId, favorite) {
    this.profile = (await this.request("POST", "/api/me/favorites", { gameId, favorite })).profile;
    this.notify();
  }

  async leaderboard(gameId) {
    if (!this.serverAvailable) return [];
    try { return (await this.request("GET", `/api/games/${encodeURIComponent(gameId)}/leaderboard`)).players; } catch { return []; }
  }

  gameStats(gameId) {
    return this.profile?.games?.[gameId] ?? null;
  }
}

/** Jogos abertos por último neste navegador (para o "Continue jogando"). Não vai para o servidor. */
export const recentGames = {
  list() {
    try {
      const ids = JSON.parse(readStorage(RECENT_STORAGE_KEY) ?? "[]");
      return Array.isArray(ids) ? ids.filter((id) => typeof id === "string") : [];
    } catch {
      return [];
    }
  },
  add(gameId) {
    writeStorage(RECENT_STORAGE_KEY, JSON.stringify([gameId, ...this.list().filter((id) => id !== gameId)].slice(0, MAXIMUM_RECENT)));
  },
};

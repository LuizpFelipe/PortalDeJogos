// Servidor do portal: serve o site (public/) e a API (/api) com a conta única,
// as estatísticas e o ranking de cada jogo. O multiplayer do Arena Arcana entra aqui também.
//
//   npm start             http://localhost:3000
//
// Variáveis de ambiente: PORT (padrão 3000), PORTAL_SECRET (chave dos tokens),
// PORTAL_DATA (pasta dos dados, padrão ./data), DATABASE_URL (guarda as contas num banco Postgres
// em vez do arquivo, para hospedagens grátis sem disco) e TRUST_PROXY=1 quando o site roda atrás de um
// proxy da hospedagem (aí o IP de quem acessa vem no cabeçalho X-Forwarded-For).

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { hashPassword, verifyPassword, loadTokenSecret, createTokenService, createAttemptLimiter } from "./security.mjs";
import { createUserStore, publicProfile } from "./storage/userStore.mjs";
import { createPersistence } from "./storage/persistence.mjs";
import { GAMES_WITH_RESULTS } from "./games/index.mjs";
import { attachArenaMultiplayer } from "./games/arena-arcana/multiplayer.mjs";

const PROJECT_ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,16}$/;
const MAXIMUM_BODY_BYTES = 10 * 1024;
const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".txt": "text/plain; charset=utf-8", ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json; charset=utf-8",
};
const SECURITY_HEADERS = { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "same-origin", "X-Frame-Options": "SAMEORIGIN" };

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function sendJson(response, status, body) {
  response.writeHead(status, { ...SECURITY_HEADERS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  response.end(JSON.stringify(body));
}

async function readJsonBody(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAXIMUM_BODY_BYTES) throw new HttpError(413, "Pedido grande demais.");
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
  } catch {
    throw new HttpError(400, "JSON inválido.");
  }
}

function validateCredentials(body) {
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!USERNAME_PATTERN.test(username)) throw new HttpError(400, "O usuário precisa ter de 3 a 16 letras, números ou _ (sem espaço nem acento).");
  if (password.length < 6 || password.length > 72) throw new HttpError(400, "A senha precisa ter de 6 a 72 caracteres.");
  return { username, password };
}

export async function createPortalServer({
  dataDirectory = process.env.PORTAL_DATA ?? join(PROJECT_ROOT, "data"), staticDirectory = join(PROJECT_ROOT, "public"),
  multiplayerLobbySeconds, databaseUrl = process.env.DATABASE_URL,
} = {}) {
  const staticRoot = resolve(staticDirectory);
  const catalog = JSON.parse(await readFile(join(staticRoot, "jogos", "catalogo.json"), "utf8"));
  const catalogIds = new Set(catalog.games.map((game) => game.id));
  const persistence = await createPersistence({ filePath: join(dataDirectory, "users.json"), databaseUrl });
  const users = await createUserStore(persistence, GAMES_WITH_RESULTS);
  users.persistence = persistence;
  const tokens = createTokenService(await loadTokenSecret(persistence));
  // numa escola muitos alunos saem pelo mesmo IP: o limite de login é por IP + usuário
  const loginLimiter = createAttemptLimiter({ limit: 8, windowSeconds: 10 * 60 });
  const registerLimiter = createAttemptLimiter({ limit: 40, windowSeconds: 60 * 60 });

  // atrás do proxy da hospedagem todo mundo chegaria com o mesmo IP (o do proxy): o limite de
  // tentativas de senha travaria todos juntos. Com TRUST_PROXY=1 vale o IP que o proxy informa.
  const trustProxy = process.env.TRUST_PROXY === "1";
  const clientKey = (request) => {
    if (trustProxy) {
      const forwarded = String(request.headers["x-forwarded-for"] ?? "").split(",")[0].trim();
      if (forwarded) return forwarded;
    }
    return request.socket.remoteAddress ?? "desconhecido";
  };
  const authenticatedUser = (request) => {
    const header = request.headers.authorization ?? "";
    const userId = tokens.verify(header.startsWith("Bearer ") ? header.slice(7) : "");
    const user = userId ? users.findById(userId) : null;
    if (!user) throw new HttpError(401, "Entre na sua conta de novo.");
    return user;
  };
  const gameWithResults = (gameId) => {
    const game = GAMES_WITH_RESULTS[gameId];
    if (!game) throw new HttpError(404, "Esse jogo não tem ranking.");
    return game;
  };

  async function recordResult(request, gameId) {
    const user = authenticatedUser(request);
    const { result, error } = gameWithResults(gameId).validateResult(await readJsonBody(request));
    if (error) throw new HttpError(400, error);
    return { profile: publicProfile(users.recordResult(user.id, gameId, result)) };
  }
  const leaderboard = (gameId) => {
    gameWithResults(gameId);
    return { players: users.leaderboard(gameId, 10) };
  };

  // [método, caminho (com :parâmetros), função]
  const routes = [
    ["GET", "/api/health", async () => ({ ok: true, name: "portal", time: new Date().toISOString() })],

    ["POST", "/api/auth/register", async (request) => {
      const key = clientKey(request);
      if (registerLimiter.isBlocked(key)) throw new HttpError(429, "Muitas contas criadas daqui. Tente mais tarde.");
      const { username, password } = validateCredentials(await readJsonBody(request));
      if (users.findByUsername(username)) throw new HttpError(409, "Esse nome de usuário já existe.");
      const user = await users.create({ username, passwordHash: await hashPassword(password) });
      if (!user) throw new HttpError(409, "Esse nome de usuário já existe.");
      registerLimiter.recordFailure(key); // conta como uso do limite de cadastros
      return { status: 201, body: { token: tokens.issue(user.id), profile: publicProfile(user) } };
    }],

    ["POST", "/api/auth/login", async (request) => {
      const body = await readJsonBody(request);
      const username = typeof body.username === "string" ? body.username.trim() : "";
      const password = typeof body.password === "string" ? body.password : "";
      const key = `${clientKey(request)}|${username.toLowerCase()}`;
      if (loginLimiter.isBlocked(key)) throw new HttpError(429, "Muitas tentativas. Espere alguns minutos.");
      const user = users.findByUsername(username);
      // mesma resposta para usuário inexistente e senha errada (não revela quais nomes existem)
      if (!user || !(await verifyPassword(password, user.passwordHash))) {
        loginLimiter.recordFailure(key);
        throw new HttpError(401, "Usuário ou senha incorretos.");
      }
      loginLimiter.reset(key);
      return { token: tokens.issue(user.id), profile: publicProfile(user) };
    }],

    ["GET", "/api/me", async (request) => ({ profile: publicProfile(authenticatedUser(request)) })],

    ["POST", "/api/me/favorites", async (request) => {
      const user = authenticatedUser(request);
      const body = await readJsonBody(request);
      if (!catalogIds.has(body.gameId)) throw new HttpError(404, "Jogo não encontrado.");
      return { profile: publicProfile(users.setFavorite(user.id, body.gameId, body.favorite === true)) };
    }],

    ["POST", "/api/games/:gameId/results", async (request, { gameId }) => recordResult(request, gameId)],
    ["GET", "/api/games/:gameId/leaderboard", async (request, { gameId }) => leaderboard(gameId)],

    // caminhos antigos que o Arena Arcana usa quando roda sozinho: continuam valendo para ele
    ["POST", "/api/matches", async (request) => recordResult(request, "arena-arcana")],
    ["GET", "/api/leaderboard", async () => leaderboard("arena-arcana")],
  ].map(([method, path, handler]) => {
    const names = [];
    const pattern = new RegExp(`^${path.replace(/:([A-Za-z]+)/g, (match, name) => { names.push(name); return "([a-z0-9-]{1,40})"; })}$`);
    return { method, pattern, names, handler };
  });

  function findRoute(method, pathname) {
    for (const route of routes) {
      const match = route.method === method && route.pattern.exec(pathname);
      if (match) return { handler: route.handler, parameters: Object.fromEntries(route.names.map((name, index) => [name, match[index + 1]])) };
    }
    return null;
  }

  async function serveStatic(request, response, pathname) {
    let relativePath = decodeURIComponent(pathname).replace(/^\/+/, "");
    if (relativePath === "" || relativePath.endsWith("/")) relativePath += "index.html";
    const filePath = normalize(join(staticRoot, relativePath));
    if (filePath !== staticRoot && !filePath.startsWith(staticRoot + sep)) throw new HttpError(403, "Proibido.");
    if (filePath.split(sep).some((part) => part.startsWith(".") && part.length > 1)) throw new HttpError(404, "Não encontrado.");
    try {
      const information = await stat(filePath);
      if (!information.isFile()) throw new Error("não é arquivo");
    } catch {
      throw new HttpError(404, "Não encontrado.");
    }
    response.writeHead(200, { ...SECURITY_HEADERS, "Content-Type": CONTENT_TYPES[extname(filePath)] ?? "application/octet-stream", "Cache-Control": "no-cache" });
    response.end(request.method === "HEAD" ? undefined : await readFile(filePath));
  }

  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, "http://localhost");
    try {
      if (pathname.startsWith("/api/")) {
        const route = findRoute(request.method, pathname);
        if (!route) throw new HttpError(404, "Rota não encontrada.");
        const result = await route.handler(request, route.parameters);
        if (result && result.status) sendJson(response, result.status, result.body);
        else sendJson(response, 200, result);
        return;
      }
      if (request.method !== "GET" && request.method !== "HEAD") throw new HttpError(405, "Método não permitido.");
      await serveStatic(request, response, pathname);
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500;
      if (status === 500) console.error(error);
      if (pathname.startsWith("/api/")) sendJson(response, status, { error: status === 500 ? "Erro no servidor." : error.message });
      else { response.writeHead(status, { ...SECURITY_HEADERS, "Content-Type": "text/plain; charset=utf-8" }); response.end(status === 404 ? "Não encontrado." : error.message); }
    }
  });

  // multiplayer do Arena Arcana (WebSocket em /ws/arena-arcana): a partida roda aqui no servidor,
  // e o resultado de quem está logado entra no ranking do portal
  const arenaArcana = GAMES_WITH_RESULTS["arena-arcana"];
  const multiplayer = attachArenaMultiplayer(server, {
    lobbySeconds: multiplayerLobbySeconds,
    authenticate: (token) => {
      const user = users.findById(tokens.verify(token));
      return user ? { id: user.id, username: user.username, xp: arenaArcana.experienceOf(user.games?.["arena-arcana"]) } : null;
    },
    onMatchResult: (account, rawResult) => {
      const { result, error } = arenaArcana.validateResult(rawResult);
      if (error) { console.error("Resultado recusado:", error); return; }
      users.recordResult(account.id, "arena-arcana", result);
    },
  });

  return { server, users, multiplayer };
}

// executado direto: node server/index.mjs
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 3000);
  const { server, users } = await createPortalServer();
  server.listen(port, () => console.log(`Portal rodando em http://localhost:${port} · contas no ${users.persistence.description}`));
  const shutdown = async () => {
    await users.flush();
    await users.persistence.close();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

// Testes do servidor do portal: sobe um servidor temporário (com o site de verdade em public/)
// e testa cada rota. Uso: npm test
import { createPortalServer } from "../server/index.mjs";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";

const dataDirectory = await mkdtemp(join(tmpdir(), "portal-test-"));
const { server, users, multiplayer } = await createPortalServer({ dataDirectory, multiplayerLobbySeconds: 1 });
await new Promise((resolve) => server.listen(0, resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const call = async (method, path, body, token) => {
  const response = await fetch(base + path, { method, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { status: response.status, body: await response.json().catch(() => null) };
};
const arenaMatch = (overrides = {}) => ({ classId: "mage", placement: 1, kills: 3, durationSeconds: 95, fighterCount: 8, ...overrides });
let passed = 0;
const test = async (name, run) => { await run(); passed++; console.log("  ok -", name); };

try {
  await test("health responde como portal", async () => {
    const result = await call("GET", "/api/health");
    assert.equal(result.body.ok, true);
    assert.equal(result.body.name, "portal");
  });
  await test("recusa usuário inválido", async () => assert.equal((await call("POST", "/api/auth/register", { username: "a b", password: "123456" })).status, 400));
  await test("recusa senha curta", async () => assert.equal((await call("POST", "/api/auth/register", { username: "luiz", password: "123" })).status, 400));
  let token;
  await test("cria conta (sem devolver a senha)", async () => {
    const result = await call("POST", "/api/auth/register", { username: "Luiz_Teste", password: "segredo123" });
    assert.equal(result.status, 201);
    assert.ok(result.body.token);
    assert.equal(result.body.profile.username, "Luiz_Teste");
    assert.equal(result.body.profile.passwordHash, undefined);
    assert.deepEqual(result.body.profile.games, {});
    token = result.body.token;
  });
  await test("não deixa repetir o nome (sem diferenciar maiúsculas)", async () => assert.equal((await call("POST", "/api/auth/register", { username: "luiz_teste", password: "outrasenha" })).status, 409));
  await test("senha errada não entra", async () => assert.equal((await call("POST", "/api/auth/login", { username: "Luiz_Teste", password: "errada123" })).status, 401));
  await test("usuário inexistente dá a mesma resposta", async () => {
    const result = await call("POST", "/api/auth/login", { username: "ninguem", password: "qualquer1" });
    assert.equal(result.status, 401);
    assert.equal(result.body.error, "Usuário ou senha incorretos.");
  });
  await test("entra com a senha certa", async () => {
    const result = await call("POST", "/api/auth/login", { username: "luiz_teste", password: "segredo123" });
    assert.equal(result.status, 200);
    token = result.body.token;
  });
  await test("/api/me exige token", async () => assert.equal((await call("GET", "/api/me")).status, 401));
  await test("token adulterado é recusado", async () => assert.equal((await call("GET", "/api/me", null, token.slice(0, -2) + "xx")).status, 401));
  await test("/api/me com token", async () => assert.equal((await call("GET", "/api/me", null, token)).body.profile.username, "Luiz_Teste"));

  await test("resultado do Arena Arcana entra nas estatísticas do jogo", async () => {
    await call("POST", "/api/games/arena-arcana/results", arenaMatch(), token);
    const result = await call("POST", "/api/games/arena-arcana/results", arenaMatch({ classId: "knight", placement: 4, kills: 1, durationSeconds: 60 }), token);
    const stats = result.body.profile.games["arena-arcana"];
    assert.equal(stats.matchesPlayed, 2);
    assert.equal(stats.wins, 1);
    assert.equal(stats.kills, 4);
    assert.ok(stats.xp > 0, "ganha XP");
    assert.equal(stats.xp, 287);
    assert.equal(stats.level, 3, "287 XP: passou dos níveis 1 (100) e 2 (150)");
    assert.equal(stats.bestPlacement, 1);
    assert.equal(stats.winsByClass.mage, 1);
  });
  await test("caminho antigo do jogo (/api/matches) também salva", async () => {
    const result = await call("POST", "/api/matches", arenaMatch({ placement: 2, kills: 2 }), token);
    assert.equal(result.status, 200);
    assert.equal(result.body.profile.games["arena-arcana"].matchesPlayed, 3);
  });
  await test("aceita a Sombra e a Necromante em duplas", async () => {
    const result = await call("POST", "/api/games/arena-arcana/results", arenaMatch({ classId: "assassin", placement: 1, mode: "duos" }), token);
    assert.equal(result.status, 200);
    assert.equal((await call("POST", "/api/games/arena-arcana/results", arenaMatch({ classId: "necromancer", placement: 5, mode: "duos" }), token)).status, 400);
  });
  await test("resultado exige conta", async () => assert.equal((await call("POST", "/api/games/arena-arcana/results", arenaMatch())).status, 401));
  await test("recusa resultado absurdo", async () => assert.equal((await call("POST", "/api/games/arena-arcana/results", arenaMatch({ kills: 50 }), token)).status, 400));
  await test("jogo sem ranking dá 404", async () => assert.equal((await call("POST", "/api/games/jogo-inventado/results", arenaMatch(), token)).status, 404));
  await test("ranking por jogo e pelo caminho antigo", async () => {
    assert.equal((await call("GET", "/api/games/arena-arcana/leaderboard")).body.players[0].username, "Luiz_Teste");
    assert.equal((await call("GET", "/api/leaderboard")).body.players[0].wins, 2);
  });
  await test("favoritar e desfavoritar", async () => {
    assert.deepEqual((await call("POST", "/api/me/favorites", { gameId: "arena-arcana", favorite: true }, token)).body.profile.favorites, ["arena-arcana"]);
    assert.deepEqual((await call("POST", "/api/me/favorites", { gameId: "arena-arcana", favorite: false }, token)).body.profile.favorites, []);
  });
  await test("não favorita jogo que não está no catálogo", async () => assert.equal((await call("POST", "/api/me/favorites", { gameId: "nao-existe", favorite: true }, token)).status, 404));
  await test("bloqueia depois de muitas senhas erradas", async () => {
    for (let attempt = 0; attempt < 8; attempt++) await call("POST", "/api/auth/login", { username: "Luiz_Teste", password: "chute" + attempt });
    assert.equal((await call("POST", "/api/auth/login", { username: "Luiz_Teste", password: "segredo123" })).status, 429);
  });
  await test("serve o site, o catálogo e o jogo", async () => {
    assert.equal((await fetch(base + "/")).status, 200);
    assert.equal((await fetch(base + "/jogos/catalogo.json")).status, 200);
    assert.equal((await fetch(base + "/jogos/arena-arcana/")).status, 200);
  });
  await test("bloqueia caminhos fora da pasta do site", async () => {
    assert.notEqual((await fetch(base + "/%2e%2e/%2e%2e/etc/passwd")).status, 200);
    assert.notEqual((await fetch(base + "/%2e%2e/server/index.mjs")).status, 200);
    assert.notEqual((await fetch(base + "/%2e%2e/data/users.json")).status, 200);
  });
  await test("multiplayer: entra com a conta, vê o saguão e a partida começa", async () => {
    const login = await call("POST", "/api/auth/register", { username: "Online_Teste", password: "segredo123" });
    const socket = new WebSocket(`ws://127.0.0.1:${server.address().port}/ws/arena-arcana`);
    const messages = [];
    socket.addEventListener("message", (event) => messages.push(JSON.parse(event.data)));
    await new Promise((resolve, reject) => { socket.addEventListener("open", resolve); socket.addEventListener("error", reject); });
    socket.send(JSON.stringify({ type: "join", token: login.body.token, name: "qualquer", classId: "druid", mapChoice: "celestes" }));
    const waitFor = async (test) => { for (let tries = 0; tries < 60 && !messages.some(test); tries++) await new Promise((resolve) => setTimeout(resolve, 100)); return messages.find(test); };
    const lobby = await waitFor((message) => message.type === "lobby");
    assert.equal(lobby.players[0].name, "Online_Teste");
    const start = await waitFor((message) => message.type === "start");
    assert.equal(start.mapId, "celestes");
    assert.ok(await waitFor((message) => message.type === "state"));
    socket.close();
  });
  await test("o que fica guardado não tem a senha", async () => {
    await users.flush();
    const saved = JSON.stringify(await users.persistence.load("users"));
    assert.ok(!saved.includes("segredo123"));
    assert.ok(saved.includes("scrypt$"));
  });
  await test("as contas continuam depois de reiniciar o servidor", async () => {
    await users.flush();
    const again = await createPortalServer({ dataDirectory, multiplayerLobbySeconds: 1 });
    await new Promise((done) => again.server.listen(0, done));
    try {
      const response = await fetch(`http://127.0.0.1:${again.server.address().port}/api/auth/login`, {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ username: "Luiz_Teste", password: "segredo123" }),
      });
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.ok(body.profile.games["arena-arcana"].xp > 0, "o XP voltou junto");
    } finally {
      again.multiplayer?.close?.();
      again.server.close();
      await again.users.persistence.close();
    }
  });
  console.log(`\n${passed} testes passaram (contas no ${users.persistence.description}).`);
} finally {
  await users.persistence.close();
  multiplayer.close();
  server.close();
  await rm(dataDirectory, { recursive: true, force: true });
}

// Traz a versão compilada de um jogo para dentro do portal (public/jogos/<id>/index.html).
//
//   npm run importar-jogo -- arena-arcana ../ArenaArcana/dist/index.html
//
// Sem o caminho, procura a pasta do jogo ao lado da pasta do portal (como em Projetos\ArenaArcana).
// Antes de importar, compile o jogo na pasta dele (npm run build).

import { copyFile, mkdir, stat } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PROJECT_ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const DEFAULT_SOURCES = {
  "arena-arcana": ["../ArenaArcana/dist/index.html", "../arenaarcana/dist/index.html"],
};

const [gameId, sourceArgument] = process.argv.slice(2);
if (!gameId || !/^[a-z0-9-]{1,40}$/.test(gameId)) {
  console.error("Uso: npm run importar-jogo -- <id-do-jogo> [caminho/do/index.html]");
  process.exit(1);
}

const candidates = sourceArgument ? [sourceArgument] : (DEFAULT_SOURCES[gameId] ?? []);
let sourcePath = null;
for (const candidate of candidates) {
  const absolutePath = resolve(PROJECT_ROOT, candidate);
  try {
    if ((await stat(absolutePath)).isFile()) { sourcePath = absolutePath; break; }
  } catch { /* tenta o próximo */ }
}
if (!sourcePath) {
  console.error(`Não achei o jogo compilado. Tentei: ${candidates.join(", ") || "(nenhum caminho)"}`);
  console.error("Compile o jogo na pasta dele (npm run build) ou passe o caminho do index.html.");
  process.exit(1);
}

const destinationDirectory = join(PROJECT_ROOT, "public", "jogos", gameId);
await mkdir(destinationDirectory, { recursive: true });
await copyFile(sourcePath, join(destinationDirectory, "index.html"));
const kilobytes = Math.round((await stat(sourcePath)).size / 1024);
console.log(`${gameId}: importado de ${sourcePath} (${kilobytes} KB) para public/jogos/${gameId}/index.html`);

// multiplayer: se o jogo gerou um módulo de servidor (dist/server/*.mjs), ele vem junto para server/games/<id>/
const MULTIPLAYER_MODULES = { "arena-arcana": "arenaMultiplayer.mjs" };
if (MULTIPLAYER_MODULES[gameId]) {
  const moduleSource = join(dirname(sourcePath), "server", MULTIPLAYER_MODULES[gameId]);
  try {
    await stat(moduleSource);
    const moduleDirectory = join(PROJECT_ROOT, "server", "games", gameId);
    await mkdir(moduleDirectory, { recursive: true });
    await copyFile(moduleSource, join(moduleDirectory, "multiplayer.mjs"));
    console.log(`${gameId}: multiplayer importado para server/games/${gameId}/multiplayer.mjs`);
  } catch {
    console.warn(`${gameId}: não achei ${moduleSource} (o multiplayer não foi atualizado)`);
  }
}

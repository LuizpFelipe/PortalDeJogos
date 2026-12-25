// Guarda as contas num arquivo JSON (data/users.json). Simples de inspecionar e de trocar
// por um banco de dados depois: o resto do servidor só usa as funções daqui.
// Gravação segura: escreve num arquivo temporário e renomeia, para nunca corromper o arquivo.
//
// Cada conta vale para o portal inteiro: as estatísticas ficam separadas por jogo em user.games.

import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { randomUUID } from "node:crypto";

const MAXIMUM_FAVORITES = 50;

export async function createUserStore(filePath, gamesWithResults) {
  let data = { users: [] };
  try {
    data = JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw new Error(`Não consegui ler ${filePath}: ${error.message}`);
  }

  let saveTimer = null, saving = Promise.resolve();
  const saveNow = async () => {
    await mkdir(dirname(filePath), { recursive: true });
    const temporaryPath = `${filePath}.${process.pid}.tmp`;
    await writeFile(temporaryPath, JSON.stringify(data, null, 2));
    await rename(temporaryPath, filePath);
  };
  const scheduleSave = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { saving = saving.then(saveNow).catch((error) => console.error("Erro ao salvar contas:", error)); }, 150);
  };

  const byNormalizedName = (username) => data.users.find((user) => user.normalizedName === username.toLowerCase());
  const findById = (userId) => data.users.find((user) => user.id === userId) ?? null;

  return {
    findById,
    findByUsername: (username) => byNormalizedName(username) ?? null,

    async create({ username, passwordHash }) {
      if (byNormalizedName(username)) return null;
      const user = { id: randomUUID(), username, normalizedName: username.toLowerCase(), passwordHash, createdAt: new Date().toISOString(), games: {}, favorites: [] };
      data.users.push(user);
      scheduleSave();
      return user;
    },

    recordResult(userId, gameId, result) {
      const user = findById(userId), game = gamesWithResults[gameId];
      if (!user || !game) return null;
      user.games[gameId] ??= game.emptyStats();
      game.applyResult(user.games[gameId], result);
      user.games[gameId].lastPlayedAt = new Date().toISOString();
      scheduleSave();
      return user;
    },

    setFavorite(userId, gameId, isFavorite) {
      const user = findById(userId);
      if (!user) return null;
      const without = user.favorites.filter((favoriteId) => favoriteId !== gameId);
      user.favorites = isFavorite ? [gameId, ...without].slice(0, MAXIMUM_FAVORITES) : without;
      scheduleSave();
      return user;
    },

    leaderboard(gameId, limit = 10) {
      const game = gamesWithResults[gameId];
      if (!game) return [];
      return data.users
        .filter((user) => user.games[gameId] && game.hasPlayed(user.games[gameId]))
        .map((user) => ({ username: user.username, ...game.rankingEntry(user.games[gameId]) }))
        .sort(game.compareForRanking)
        .slice(0, limit);
    },

    /** Espera a última gravação terminar (usado ao desligar o servidor e nos testes). */
    async flush() {
      clearTimeout(saveTimer);
      await saving;
      await saveNow();
    },
  };
}

/** O que pode sair do servidor sobre um usuário: nunca o hash da senha. */
export function publicProfile(user) {
  return { username: user.username, createdAt: user.createdAt, favorites: user.favorites, games: user.games };
}

// Regras do Arena Arcana no portal: o que é um resultado válido, como ele entra nas
// estatísticas do jogador e como o ranking é ordenado.

const CLASS_IDS = ["mage", "knight", "archer", "druid"];

export const arenaArcana = {
  id: "arena-arcana",

  emptyStats() {
    return {
      matchesPlayed: 0, wins: 0, kills: 0, bestPlacement: null, totalSecondsPlayed: 0,
      winsByClass: Object.fromEntries(CLASS_IDS.map((classId) => [classId, 0])),
    };
  },

  /** Confere o pedido e devolve o resultado limpo, ou uma mensagem de erro. */
  validateResult(body) {
    const fighterCount = Number(body.fighterCount);
    const placement = Number(body.placement), kills = Number(body.kills), durationSeconds = Number(body.durationSeconds);
    if (!CLASS_IDS.includes(body.classId)) return { error: "Classe inválida." };
    if (!Number.isInteger(fighterCount) || fighterCount < 2 || fighterCount > 64) return { error: "Número de lutadores inválido." };
    if (!Number.isInteger(placement) || placement < 1 || placement > fighterCount) return { error: "Colocação inválida." };
    if (!Number.isInteger(kills) || kills < 0 || kills > fighterCount - 1) return { error: "Abates inválidos." };
    if (!Number.isFinite(durationSeconds) || durationSeconds < 0 || durationSeconds > 3600) return { error: "Duração inválida." };
    return { result: { classId: body.classId, placement, kills, durationSeconds: Math.round(durationSeconds), fighterCount } };
  },

  applyResult(stats, { classId, placement, kills, durationSeconds, fighterCount }) {
    stats.matchesPlayed += 1;
    stats.kills += kills;
    stats.totalSecondsPlayed += durationSeconds;
    if (placement === 1) {
      stats.wins += 1;
      stats.winsByClass[classId] = (stats.winsByClass[classId] ?? 0) + 1;
    }
    if (stats.bestPlacement === null || placement < stats.bestPlacement) stats.bestPlacement = placement;
    stats.lastFighterCount = fighterCount;
  },

  hasPlayed: (stats) => stats.matchesPlayed > 0,

  compareForRanking: (first, second) => second.wins - first.wins || second.kills - first.kills || first.matchesPlayed - second.matchesPlayed,

  rankingEntry: (stats) => ({ wins: stats.wins, kills: stats.kills, matchesPlayed: stats.matchesPlayed }),
};

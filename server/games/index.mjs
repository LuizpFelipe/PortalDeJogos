// Jogos que guardam resultados no servidor. Cada jogo novo com ranking ganha um arquivo
// nesta pasta (com as mesmas funções do arenaArcana.mjs) e uma linha aqui.
// Jogos sem ranking só precisam aparecer no catálogo (public/jogos/catalogo.json).

import { arenaArcana } from "./arenaArcana.mjs";

export const GAMES_WITH_RESULTS = Object.fromEntries([arenaArcana].map((game) => [game.id, game]));

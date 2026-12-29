import { Chess } from "chess.js";
import type { Sight } from "../engine/sight";
import { resultOf, type Color, type Game, type Outcome } from "./game";

/** Os duelos do Road To GM, na ordem da história. Quem enfrenta a pessoa em cada um leva o mesmo nome. */
export const DUEL_IDS = [
  "kid", "bishop", "master",
  "speed", "theory", "champion",
  "presto", "penny", "vance",
  "decimal", "fortuna", "sylvie",
  "philidor", "anderssen", "morphy",
  "scout", "inspector", "overlord",
] as const;
/** Os duelos fora da ordem: a história anda sem eles. */
export const SIDE_DUEL_IDS = ["simul"] as const;
export type StoryDuelId = (typeof DUEL_IDS)[number];
export type DuelId = StoryDuelId | (typeof SIDE_DUEL_IDS)[number];

export interface Duel {
  /** Posição inicial. Os dois reis ficam no tabuleiro porque as regras e o Stockfish precisam deles. */
  start: string;
  player: Color;
  /** Como se vence: chegar primeiro com um peão (mate também vale), só dando mate, ou só não levando mate. */
  goal: "promote" | "mate" | "survive";
  opponent: Sight;
  /** A chance de o adversário jogar qualquer coisa neste lance. */
  distraction?: (game: Game) => number;
}

export const DUELS: Record<DuelId, Duel> = {
  /** A simultânea da campeã do mundo: ela com tudo, a pessoa com o rei e os peões, por quinze lances. */
  simul: {
    start: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/4K3 w kq - 0 1",
    player: "white",
    goal: "survive",
    opponent: {
      reach: [0, 0, 0.05, 0.15, 0.2, 0.2, 0.4],
      grip: 5,
      instinct: { check: 1.5, develop: 0.8 },
    },
  },
  /** Corrida de peões. Ela corre, mas nem sempre faz a conta de quem chega antes. */
  kid: {
    start: "4k3/2ppp3/8/8/8/8/2PPP3/4K3 w - - 0 1",
    player: "white",
    goal: "promote",
    opponent: { reach: [0.45, 0.35, 0.2], grip: 1.3, instinct: { capture: 0.6, recapture: 1.5, pawn: 0.8 } },
    distraction: () => 0.12,
  },
  /**
   * Rei e três peões contra rei e bispo. Ele se distrai enquanto os peões estão longe e
   * joga sério quando um deles se aproxima, senão bastaria correr com um peão.
   */
  bishop: {
    start: "2b1k3/8/8/8/8/8/2PPP3/4K3 w - - 0 1",
    player: "white",
    goal: "promote",
    opponent: { reach: [0.05, 0.1, 0.1, 0.1, 0.1, 0.1, 0.45], grip: 5, instinct: { capture: 1, exposed: -1 } },
    distraction: (game) => (pawnIsClose(game, "white") ? 0.08 : 0.6),
  },
  /** Os bispos que a pessoa ganhou contra os cavalos do velho mestre. */
  master: {
    start: "1n2k1n1/2pppp2/8/8/8/8/2PPPP2/2B1KB2 w - - 0 1",
    player: "white",
    goal: "promote",
    opponent: {
      reach: [0.5, 0.3, 0.08, 0.07, 0.05],
      grip: 1.4,
      instinct: { capture: 0.6, recapture: 1.5, exposed: -0.4, rescue: 1, check: 0.8, develop: 0.5 },
    },
    distraction: () => 0.2,
  },
  /** O apressado, com as torres, contra os bispos e os cavalos. Ele joga rápido demais e às vezes erra feio. */
  speed: {
    start: "r3k2r/2pppp2/8/8/8/N7/2PPPP2/2B1KBN1 w - - 0 1",
    player: "white",
    goal: "promote",
    opponent: {
      reach: [0.4, 0.33, 0.1, 0.1, 0.07],
      grip: 1.8,
      instinct: { capture: 1, recapture: 1.8, exposed: -0.3, rescue: 1.2, check: 2 },
    },
    distraction: () => 0.12,
  },
  /** O professor tem a Dama, a pessoa tem as torres. Ele joga bem enquanto a partida segue o livro. */
  theory: {
    start: "1nbqkbn1/pppppppp/8/8/8/8/PPPPPPPP/RNB1KBNR w KQ - 0 1",
    player: "white",
    goal: "mate",
    opponent: {
      reach: [0.62, 0.22, 0.04, 0.04, 0.03, 0.02, 0.03],
      grip: 1.35,
      instinct: { capture: 0.45, recapture: 1.8, exposed: -0.35, rescue: 1.4, check: 1.2, castle: 1.6, develop: 0.8 },
    },
    distraction: ({ moves }) => (moves.length < BOOK_MOVES ? 0 : 0.18),
  },
  /** A final do regional: uma partida normal, com o time completo. */
  champion: {
    start: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    player: "white",
    goal: "mate",
    opponent: {
      reach: [0.58, 0.25, 0.04, 0.04, 0.03, 0.03, 0.03],
      grip: 1.4,
      instinct: { capture: 0.4, recapture: 1.85, exposed: -0.3, rescue: 1.5, check: 1.8, castle: 1.7, develop: 0.7 },
    },
  },
  /** O mágico sai com a Dama cedo e já ameaça mate em f2. Vê os próprios truques e esquece da defesa. */
  presto: {
    start: "rnb1k1nr/pppp1ppp/5q2/2b1p3/4P3/2NP4/PPP2PPP/R1BQKBNR w KQkq - 1 4",
    player: "white",
    goal: "mate",
    opponent: {
      reach: [0.62, 0.23, 0.04, 0.04, 0.03, 0.02, 0.02],
      grip: 1.3,
      instinct: { capture: 0.5, recapture: 1.8, exposed: -0.15, rescue: 1.2, check: 2.4, castle: 0.8, develop: 0.5 },
    },
  },
  /** Dois peões à frente e nenhuma peça em jogo. Se é de graça, ela pega. */
  penny: {
    start: "rnbqkbnr/pppp1pp1/7p/8/2B1P3/8/PB3PPP/RN1QK1NR w KQkq - 0 6",
    player: "white",
    goal: "mate",
    opponent: {
      reach: [0.62, 0.24, 0.04, 0.03, 0.03, 0.02, 0.02],
      grip: 1.25,
      instinct: { capture: 1.4, recapture: 1.85, exposed: -0.3, rescue: 1.6, check: 1.2, castle: 1, develop: 0.4, pawn: 0.3 },
    },
  },
  /** A final do nacional: uma partida normal contra quem só pensa em atacar o rei. */
  vance: {
    start: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    player: "white",
    goal: "mate",
    opponent: {
      reach: [0.58, 0.25, 0.04, 0.04, 0.03, 0.03, 0.03],
      grip: 1.35,
      instinct: { capture: 0.45, recapture: 1.78, exposed: -0.25, rescue: 1.4, check: 2.3, castle: 1.4, develop: 0.7 },
    },
  },
  /** Final de torre e cavalo com um peão a mais. Ele não se distrai, mas não enxerga longe. */
  decimal: {
    start: "2r3k1/pp3ppp/2n5/8/8/2N5/PPP2PPP/3R2K1 w - - 0 1",
    player: "white",
    goal: "promote",
    opponent: {
      reach: [0.4, 0.28, 0.1, 0.1, 0.06, 0.06],
      grip: 1.9,
      instinct: { capture: 0.6, recapture: 1.7, exposed: -0.5, rescue: 1.4, check: 0.9 },
    },
  },
  /** Todos os peões dela estão em casas claras, e falta o bispo das escuras. */
  fortuna: {
    start: "rnbqk1nr/1p3p1p/p1p1p1p1/3p4/3P4/2N2N2/PPP1PPPP/R1BQKB1R w KQkq - 0 1",
    player: "white",
    goal: "mate",
    opponent: {
      reach: [0.57, 0.25, 0.04, 0.04, 0.04, 0.03, 0.03],
      grip: 1.4,
      instinct: { capture: 0.5, recapture: 1.75, exposed: -0.4, rescue: 1.4, check: 1.7, castle: 1.6, develop: 0.7 },
    },
  },
  /** A final do mundial. Ela sempre acha a peça que ninguém defende. */
  sylvie: {
    start: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    player: "white",
    goal: "mate",
    opponent: {
      reach: [0.56, 0.25, 0.05, 0.04, 0.04, 0.03, 0.03],
      grip: 1.4,
      instinct: { capture: 0.8, recapture: 1.7, exposed: -0.45, rescue: 1.35, check: 1.6, castle: 1.6, develop: 0.8 },
    },
  },
  /** Oito peões de cada lado, e a pessoa tem um cavalo a mais. */
  philidor: {
    start: "4k3/pppppppp/8/8/8/8/PPPPPPPP/1N2K3 w - - 0 1",
    player: "white",
    goal: "promote",
    opponent: {
      reach: [0.4, 0.27, 0.1, 0.09, 0.07, 0.07],
      grip: 1.8,
      instinct: { capture: 0.6, recapture: 1.6, exposed: -0.4, pawn: 0.8 },
    },
    distraction: () => 0.12,
  },
  /** Ele começa sem uma torre e sem um cavalo, e já está atacando. */
  anderssen: {
    start: "2bqk2r/pppp1ppp/5n2/2b1p3/4P3/3P4/PPP2PPP/RNBQKBNR w KQk - 0 4",
    player: "white",
    goal: "mate",
    opponent: {
      reach: [0.42, 0.26, 0.08, 0.08, 0.06, 0.05, 0.05],
      grip: 1.8,
      instinct: { capture: 0.6, recapture: 1.2, exposed: 0.1, rescue: 0.7, check: 2.4, castle: 1.5, develop: 0.8 },
    },
  },
  /** Ele joga sem o cavalo da dama e põe todo mundo em jogo. */
  morphy: {
    start: "r1bqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
    player: "white",
    goal: "mate",
    opponent: {
      reach: [0.48, 0.27, 0.07, 0.06, 0.04, 0.04, 0.04],
      grip: 1.7,
      instinct: { capture: 0.55, recapture: 1.6, exposed: -0.45, rescue: 1.2, check: 1.6, castle: 2, develop: 1.6 },
    },
  },
  /** Cinco cavalos e nenhum bispo nem Dama. */
  scout: {
    start: "rnnnknnr/1ppppp2/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    player: "white",
    goal: "mate",
    opponent: {
      reach: [0.42, 0.27, 0.08, 0.08, 0.05, 0.05, 0.05],
      grip: 1.8,
      instinct: { capture: 0.6, recapture: 1.6, exposed: -0.4, rescue: 1.2, check: 1.8, center: 0.4 },
    },
  },
  /** Uma muralha de peões, sem cavalos, porque cavalo fura fila. */
  inspector: {
    start: "r1bqkb1r/8/pppppppp/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    player: "white",
    goal: "mate",
    opponent: {
      reach: [0.53, 0.25, 0.06, 0.05, 0.04, 0.03, 0.04],
      grip: 1.5,
      instinct: { capture: 0.5, recapture: 1.8, exposed: -0.55, rescue: 1.3, check: 1, pawn: -0.3 },
    },
  },
  /** O chefão: três Damas que não se ajudam. */
  overlord: {
    start: "1q1qkq2/2ppppp1/8/8/8/8/PPPPPPPP/RNBQKBNR w KQ - 0 1",
    player: "white",
    goal: "mate",
    opponent: {
      reach: [0.48, 0.26, 0.07, 0.06, 0.05, 0.04, 0.04],
      grip: 1.6,
      instinct: { capture: 0.7, recapture: 1.4, exposed: -0.35, rescue: 1.2, check: 1.8 },
    },
  },
};

/** Quantos lances é preciso aguentar na simultânea. */
export const SURVIVE_MOVES = 15;
/** Até onde vai o que o professor decorou: dez lances de cada lado. */
const BOOK_MOVES = 20;
/** "e7e8" tem quatro letras. A quinta é a peça da promoção. */
const PLAIN_MOVE = 4;
/** Metade do tabuleiro, em fileiras. */
const HALFWAY = 4;

export type DuelResult =
  | { kind: "playing"; pawnsLeft: number }
  | { kind: "promoted" }
  | { kind: "mate" }
  | { kind: "survived" }
  | { kind: "outrun" }
  | { kind: "mated" }
  | { kind: "no-pawns" }
  | { kind: "held" };

/** O jeito de perder um duelo. Cada um rende uma dica diferente. */
export type DuelLoss = "outrun" | "mated" | "no-pawns" | "held";

/** O empate encerra a partida. Nos duelos de peões, também perde quem fica sem nenhum. */
export function duelResultOf({ player, goal }: Pick<Duel, "player" | "goal">, game: Game): DuelResult {
  const promoted = goal === "promote" ? game.moves.findIndex((move) => move.promotion) : -1;
  if (promoted >= 0) return { kind: moverOf(game, promoted) === player ? "promoted" : "outrun" };
  const result = resultOf(game);
  if (result.kind === "checkmate") return { kind: result.winner === player ? "mate" : "mated" };
  const pawn = player === "white" ? /P/g : /p/g;
  const pawnsLeft = game.fen.split(" ")[0].match(pawn)?.length ?? 0;
  // Ela ainda responde ao último lance. Empatar com a campeã do mundo também é aguentar.
  if (goal === "survive" && (result.kind !== "playing" || game.moves.length >= SURVIVE_MOVES * 2)) return { kind: "survived" };
  if (goal === "promote" && pawnsLeft === 0) return { kind: "no-pawns" };
  return result.kind === "playing" ? { kind: "playing", pawnsLeft } : { kind: "held" };
}

export function duelOutcomeOf(duel: Pick<Duel, "player" | "goal">, game: Game): Outcome | null {
  const { kind } = duelResultOf(duel, game);
  if (kind === "playing") return null;
  if (kind === "held") return "draw";
  return kind === "promoted" || kind === "mate" || kind === "survived" ? "win" : "loss";
}

/**
 * Onde coroar um peão já é vencer, o motor não sabe disso: ele acha que ainda dá tempo de tomar a Dama
 * nova. Aqui ficam de fora os lances que deixam o outro lado coroar logo em seguida, se houver saída.
 */
export function withoutGivingPromotion<T extends { move: string }>({ goal }: Pick<Duel, "goal">, fen: string, candidates: readonly T[]) {
  if (goal !== "promote") return candidates;
  const winning = candidates.filter(({ move }) => move.length > PLAIN_MOVE);
  if (winning.length > 0) return winning;
  const safe = candidates.filter(({ move }) => {
    const board = new Chess(fen);
    board.move(move);
    return !board.moves({ verbose: true }).some(({ promotion }) => promotion);
  });
  return safe.length > 0 ? safe : candidates;
}

/** Quem fez um lance, já que o duelo pode começar com as pretas. */
function moverOf(game: Game, index: number): Color {
  const whiteStarts = game.start.split(" ")[1] === "w";
  return (index % 2 === 0) === whiteStarts ? "white" : "black";
}

function pawnIsClose(game: Game, player: Color) {
  const rows = game.fen.split(" ")[0].split("/");
  return player === "white"
    ? rows.slice(0, HALFWAY).some((row) => row.includes("P"))
    : rows.slice(-HALFWAY).some((row) => row.includes("p"));
}

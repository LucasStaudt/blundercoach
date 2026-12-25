import type { Sight } from "../engine/sight";
import { resultOf, type Color, type Game, type Outcome } from "./game";

/** Os duelos do Road To GM, na ordem da história. Quem enfrenta cada um leva o mesmo nome. */
export const DUEL_IDS = ["kid", "bishop", "master", "speed", "theory", "champion"] as const;
export type DuelId = (typeof DUEL_IDS)[number];

export interface Duel {
  /** Posição inicial. Os dois reis ficam no tabuleiro porque as regras e o Stockfish precisam deles. */
  start: string;
  player: Color;
  /** Como se vence: chegar primeiro com um peão (mate também vale) ou só dando mate. */
  goal: "promote" | "mate";
  opponent: Sight;
  /** A chance de o adversário jogar qualquer coisa neste lance. */
  distraction?: (game: Game) => number;
}

export const DUELS: Record<DuelId, Duel> = {
  /** Corrida de peões. Ela corre, mas nem sempre faz a conta de quem chega antes. */
  kid: {
    start: "4k3/2ppp3/8/8/8/8/2PPP3/4K3 w - - 0 1",
    player: "white",
    goal: "promote",
    opponent: { reach: [0.45, 0.35, 0.2], grip: 1.3, instinct: { capture: 0.6, recapture: 1.5, pawn: 0.8 } },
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
    distraction: (game) => (pawnIsClose(game, "white") ? 0 : 0.5),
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
  },
  /** O apressado, com as torres, contra os bispos e os cavalos. Ele joga rápido demais e às vezes erra feio. */
  speed: {
    start: "r3k2r/2pppp2/8/8/8/8/2PPPP2/1NB1KBN1 w - - 0 1",
    player: "white",
    goal: "promote",
    opponent: {
      reach: [0.4, 0.33, 0.1, 0.1, 0.07],
      grip: 1.8,
      instinct: { capture: 1, recapture: 1.8, exposed: -0.3, rescue: 1.2, check: 2 },
    },
    distraction: () => 0.05,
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
};

/** Até onde vai o que o professor decorou: dez lances de cada lado. */
const BOOK_MOVES = 20;
/** Metade do tabuleiro, em fileiras. */
const HALFWAY = 4;

export type DuelResult =
  | { kind: "playing"; pawnsLeft: number }
  | { kind: "promoted" }
  | { kind: "mate" }
  | { kind: "outrun" }
  | { kind: "mated" }
  | { kind: "no-pawns" }
  | { kind: "held" };

/** O jeito de perder um duelo. Cada um rende uma dica diferente. */
export type DuelLoss = "outrun" | "mated" | "no-pawns" | "held";

/** Empate conta como derrota. Nos duelos de peões, também perde quem fica sem nenhum. */
export function duelResultOf({ player, goal }: Pick<Duel, "player" | "goal">, game: Game): DuelResult {
  const promoted = goal === "promote" ? game.moves.findIndex((move) => move.promotion) : -1;
  if (promoted >= 0) return { kind: moverOf(game, promoted) === player ? "promoted" : "outrun" };
  const result = resultOf(game);
  if (result.kind === "checkmate") return { kind: result.winner === player ? "mate" : "mated" };
  const pawn = player === "white" ? /P/g : /p/g;
  const pawnsLeft = game.fen.split(" ")[0].match(pawn)?.length ?? 0;
  if (goal === "promote" && pawnsLeft === 0) return { kind: "no-pawns" };
  return result.kind === "playing" ? { kind: "playing", pawnsLeft } : { kind: "held" };
}

export function duelOutcomeOf(duel: Pick<Duel, "player" | "goal">, game: Game): Outcome | null {
  const { kind } = duelResultOf(duel, game);
  if (kind === "playing") return null;
  return kind === "promoted" || kind === "mate" ? "win" : "loss";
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

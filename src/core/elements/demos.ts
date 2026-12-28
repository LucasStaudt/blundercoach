import { COSTS, ELEMENTS, type Element, type ElementMove, type Elements } from "./elements";
import { createElementGame, playElementMove, rewindElements, type ElementGame } from "./game";
import type { Scene } from "./map";

/** O que o tabuleiro pode demonstrar antes da partida. */
export type Show = Element | Scene;

const FULL = Math.max(...ELEMENTS.map((element) => COSTS[element]));
const step = (from: string, to: string, cast?: string): ElementMove => ({ from, to, ...(cast && { cast }) });

/** Só os reis andam, até a hora de o tabuleiro agir. */
const WALK = [step("h1", "g1"), step("a8", "b8"), step("g1", "h1"), step("b8", "a8")];

/** Cada poder em uma cena curta: um poder solto com o lance, e o que ele rende em seguida. */
const POWERS: Record<Element, { fen: string; moves: ElementMove[] }> = {
  // Só dá tempo de salvar uma: a torre ataca o bispo, e o fogo queima o cavalo.
  fire: {
    fen: "6k1/5ppp/8/3n4/6b1/8/5PPP/R5K1 w - - 0 1",
    moves: [step("a1", "a4", "d5"), step("g4", "e2"), step("a4", "e4")],
  },
  water: {
    fen: "6k1/5ppp/8/2n1b3/3p4/8/5PPP/3R2K1 w - - 0 1",
    moves: [step("d1", "e1", "d5"), step("h7", "h6"), step("e1", "e3")],
  },
  // O cavalo congelado não defende a torre.
  ice: {
    fen: "6k1/5ppp/2n5/8/3r4/8/5PPP/3R2K1 w - - 0 1",
    moves: [step("d1", "d4", "c6"), step("h7", "h6"), step("d4", "c4")],
  },
  lightning: {
    fen: "6k1/5ppp/2n5/1b1r4/8/1n6/5PPP/1R4K1 w - - 0 1",
    moves: [step("b1", "b3", "b3"), step("h7", "h6"), step("b3", "b5")],
  },
};

const SEEDS: Record<Scene, number> = { volcano: 15, sea: 1, glacier: 1, storm: 3 };
/** O que cada cenário faz aparece no oitavo lance. */
const FROM = 5;

/** Os quadros de uma cena curta, que mostra o que um poder ou um cenário faz. */
export function demoOf(show: Show): ElementGame[] {
  if (show in SEEDS) {
    const scene = show as Scene;
    const moves = Array.from({ length: 10 }, (_, index) => WALK[index % WALK.length]);
    const start = createElementGame({ white: "fire", black: "water" }, scene, SEEDS[scene], "k7/pp6/2n2n2/3bp3/3PB3/2N2N2/6PP/7K w - - 0 1");
    return framesOf(start, moves).slice(FROM);
  }
  const element = show as Element;
  const elements: Elements = { white: element, black: element };
  const start = createElementGame(elements, "volcano", null, POWERS[element].fen);
  return framesOf({ ...start, positions: [{ ...start.positions[0], energy: [FULL, 0] }] }, POWERS[element].moves);
}

function framesOf(start: ElementGame, moves: readonly ElementMove[]) {
  let game = start;
  for (const move of moves) {
    const next = playElementMove(game, move);
    if (!next) throw new Error(`Lance impossível na demonstração: ${move.from}${move.to} em ${game.fen}`);
    game = next;
  }
  return Array.from({ length: moves.length + 1 }, (_, index) => rewindElements(game, index));
}

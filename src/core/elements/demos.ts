import { ELEMENTS, type Element, type ElementMove } from "./elements";
import { createElementGame, playElementMove, rewindElements, type ElementGame } from "./game";
import type { MapEventKind } from "./map";

interface Scene {
  fen: string;
  /** Uma semente que começa pelo acontecimento da cena. Os poderes são mostrados com o tabuleiro quieto. */
  seed: number | null;
  /** Em que lance a cena começa. */
  from: number;
  moves: ElementMove[];
}

const step = (from: string, to: string, element?: Element): ElementMove => ({ from, to, ...(element && { element }) });

/** Só os reis andam, até a hora de o tabuleiro agir. */
const WALK = [step("h1", "g1"), step("a8", "b8"), step("g1", "h1"), step("b8", "a8")];
const walk = (count: number) => Array.from({ length: count }, (_, index) => WALK[index % WALK.length]);

const SCENES: Record<Element | MapEventKind, Scene> = {
  fire: {
    fen: "6k1/5ppp/1p2p3/3n4/8/2B2N2/5PPP/6K1 w - - 0 1",
    seed: null,
    from: 0,
    moves: [step("d5", "d5", "fire"), step("h7", "h6"), step("f3", "e5")],
  },
  water: {
    fen: "3r2k1/5ppp/3r4/8/8/8/3R1PPP/3R2K1 w - - 0 1",
    seed: null,
    from: 0,
    moves: [step("d6", "e5", "water"), step("h7", "h6"), step("d2", "d8")],
  },
  earth: {
    fen: "4r1k1/5ppp/8/8/8/2N5/5PPP/4K2R w - - 0 1",
    seed: null,
    from: 0,
    moves: [step("e4", "e4", "earth"), step("h7", "h6"), step("c3", "d5")],
  },
  air: {
    fen: "6k1/5ppp/2p5/8/8/8/PPPPPPPP/R1BQ2K1 w - - 0 1",
    seed: null,
    from: 0,
    moves: [step("c1", "c3", "air"), step("h7", "h6"), step("c3", "d4")],
  },
  volcano: { fen: "k7/pp6/8/4n3/8/8/6PP/7K w - - 0 1", seed: 16, from: 6, moves: walk(13) },
  river: { fen: "k7/pp6/8/2n1p3/3PN3/8/6PP/7K w - - 0 1", seed: 3, from: 6, moves: walk(13) },
  quake: { fen: "k7/pp6/8/8/8/8/6PP/7K w - - 0 1", seed: 15, from: 6, moves: walk(13) },
  whirlwind: { fen: "k7/pp6/8/8/8/8/6PP/3R3K w - - 0 1", seed: 9, from: 6, moves: [...walk(8), step("d1", "d3"), step("a8", "b8")] },
};

/** Os quadros de uma cena curta, que mostra o que um poder ou um acontecimento faz. */
export function demoOf(show: Element | MapEventKind): ElementGame[] {
  const { fen, seed, from, moves } = SCENES[show];
  const element = ELEMENTS.find((one) => one === show) ?? "fire";
  let game = createElementGame({ white: element, black: "fire" }, seed, fen);
  for (const move of moves) {
    const next = playElementMove(game, move);
    if (!next) throw new Error(`Lance impossível na demonstração: ${show} ${move.from}${move.to}`);
    game = next;
  }
  return Array.from({ length: moves.length - from + 1 }, (_, index) => rewindElements(game, from + index));
}

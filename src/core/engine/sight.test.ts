import { describe, expect, it } from "vitest";
import { chooseMove, depthOf, drawDepth, readCandidates, type Sight } from "./sight";

const SHARP: Sight = { reach: [0, 0, 0, 1], grip: 50, instinct: {} };
const half = () => 0.5;

describe("leitura do Stockfish", () => {
  it("guarda a nota de cada lance em cada profundidade", () => {
    const lines = [
      "info depth 1 seldepth 2 multipv 1 score cp 13 nodes 9 pv c1g5",
      "info depth 1 seldepth 2 multipv 2 score cp -4 nodes 9 pv h2h3 a7a6",
      "info depth 2 seldepth 2 multipv 1 score mate 2 nodes 9 pv h2h3 a7a6",
      "info depth 2 seldepth 2 multipv 2 score mate -1 nodes 9 pv c1g5",
      "info depth 2 currmove h2h3 currmovenumber 1",
    ];
    expect(readCandidates(lines)).toEqual([
      { move: "c1g5", scores: [13, -99_999], line: ["c1g5"] },
      { move: "h2h3", scores: [-4, 99_998], line: ["h2h3", "a7a6"] },
    ]);
  });
});

describe("até onde o adversário enxerga", () => {
  it("sorteia a profundidade pelos pesos", () => {
    const sight = { ...SHARP, reach: [0.2, 0, 0.3, 0.5] };
    expect([0.1, 0.25, 0.49, 0.9].map((ticket) => drawDepth(sight, () => ticket))).toEqual([0, 2, 2, 3]);
    expect(depthOf(sight)).toBe(3);
    expect(depthOf({ ...SHARP, reach: [1] })).toBe(1);
  });

  it("cai no golpe que só aparece mais fundo do que ele calcula", () => {
    const start = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    const candidates = [
      { move: "e2e4", scores: [80, 80, -500], line: [] },
      { move: "d2d4", scores: [20, 20, 20], line: [] },
    ];
    expect(chooseMove(start, candidates, SHARP, undefined, half)).toBe("d2d4");
    expect(chooseMove(start, candidates, { ...SHARP, reach: [0, 0, 1] }, undefined, half)).toBe("e2e4");
  });

  it("só pelo instinto, faz o que chama a atenção mesmo que seja ruim", () => {
    // A Dama pode tomar o peão de d5, que está defendido.
    const fen = "4k3/8/4p3/3p4/8/8/3Q4/4K3 w - - 0 1";
    const candidates = [
      { move: "d2d5", scores: [-800], line: [] },
      { move: "d2d4", scores: [300], line: [] },
    ];
    const greedy: Sight = { reach: [1], grip: 50, instinct: { capture: 9 } };
    expect(chooseMove(fen, candidates, greedy, undefined, half)).toBe("d2d5");
    expect(chooseMove(fen, candidates, SHARP, undefined, half)).toBe("d2d4");
  });
});

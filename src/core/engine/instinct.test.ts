import { describe, expect, it } from "vitest";
import { readInstincts } from "./instinct";

const read = (fen: string, move: string, last?: string) => readInstincts(fen, [move], last)[0];

describe("o que chama a atenção em um lance", () => {
  it("reconhece desenvolver, avançar um peão e sair cedo com a dama", () => {
    const start = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    expect(read(start, "g1f3")).toMatchObject({ develop: 1, pawn: 0, exposed: 0, capture: 0 });
    expect(read(start, "e2e4")).toMatchObject({ develop: 0, pawn: 1, distance: 1 });
    const open = "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2";
    expect(read(open, "d1h5")).toMatchObject({ earlyHeavy: 1, exposed: 0 });
  });

  it("vê a peça que fica solta e a que está defendida", () => {
    // O peão de d5 está defendido pelo de e6.
    const fen = "4k3/8/4p3/3p4/8/8/3Q4/4K3 w - - 0 1";
    expect(read(fen, "d2d5")).toMatchObject({ capture: 1, exposed: 9 });
    expect(read(fen, "d2d4")).toMatchObject({ capture: 0, exposed: 0 });
  });

  it("vê a retomada, só na casa em que o adversário acabou de chegar", () => {
    const fen = "4k3/8/8/3n4/4P3/8/8/4K3 w - - 0 1";
    expect(read(fen, "e4d5", "d5")).toMatchObject({ capture: 3, recapture: 1 });
    expect(read(fen, "e4d5", "e8")).toMatchObject({ capture: 3, recapture: 0 });
  });

  it("vê quando uma peça atacada escapa", () => {
    const fen = "4k3/8/8/4p3/3N4/8/8/4K3 w - - 0 1";
    expect(read(fen, "d4f3")).toMatchObject({ rescue: 1, exposed: 0, retreat: 1 });
    expect(read(fen, "e1e2")).toMatchObject({ rescue: 0, exposed: 3, king: 1 });
  });

  it("entende xeque, roque, promoção e en passant, dos dois lados", () => {
    expect(read("4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1", "e1g1")).toMatchObject({ castle: 1, king: 0 });
    expect(read("r3k3/8/8/8/8/8/8/4K3 b q - 0 1", "e8c8")).toMatchObject({ castle: 1, exposed: 0 });
    expect(read("4k3/P7/8/8/8/8/8/4K3 w - - 0 1", "a7a8q")).toMatchObject({ check: 1 });
    expect(read("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1", "e5d6")).toMatchObject({ capture: 1 });
  });
});

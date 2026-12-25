import { describe, expect, it } from "vitest";
import { ideaOfMove } from "./hints";
import { COACHES } from "./voices";

const kind = (fen: string, move: string) => ideaOfMove(fen, move).kind;

describe("ideia de um lance", () => {
  it("reconhece mate, xeque, captura e roque", () => {
    expect(kind("6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1", "a1a8")).toBe("mate");
    expect(kind("6k1/5pp1/7p/8/8/8/8/R5K1 w - - 0 1", "a1a8")).toBe("check");
    expect(ideaOfMove("4k3/8/8/3n4/8/8/8/3RK3 w - - 0 1", "d1d5")).toMatchObject({
      kind: "capture", taken: "knight", free: true,
    });
    expect(ideaOfMove("4k3/8/4p3/3n4/8/8/8/3RK3 w - - 0 1", "d1d5")).toMatchObject({ free: false });
    expect(kind("4k3/8/8/8/8/8/8/4K2R w K - 0 1", "e1g1")).toBe("castle");
  });

  it("reconhece quem foge, quem ameaça e quem entra no jogo", () => {
    expect(kind("4k3/8/8/2p5/3N4/8/8/4K3 w - - 0 1", "d4f3")).toBe("rescue");
    expect(ideaOfMove("4k3/8/8/3r4/8/8/4P3/2N1K3 w - - 0 1", "e2e4")).toMatchObject({ kind: "threat", target: "rook" });
    expect(kind("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "g1f3")).toBe("develop");
  });

  it("a dica nunca entrega a casa do lance", () => {
    for (const coach of COACHES) {
      for (const move of ["g1f3", "e2e4", "b1c3"]) {
        const idea = ideaOfMove("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", move);
        expect(coach.hint(idea)).not.toMatch(/[a-h][1-8]/);
        expect(coach.reason(idea)).toBeTruthy();
      }
    }
  });
});

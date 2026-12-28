import { describe, expect, it } from "vitest";
import { describeMistake } from "./facts";
import { COACHES } from "./voices";

const base = { before: 0, after: -500, bestLine: [] };

describe("o que aconteceu no erro", () => {
  it("peça levada para uma casa atacada e sem defesa", () => {
    const fact = describeMistake({
      ...base,
      fen: "rnbqkbnr/pppp1ppp/8/4p3/8/5N2/PPPPPPPP/RNBQKB1R w KQkq - 0 1",
      played: "f3g5",
      replyLine: ["d8g5", "d2d4", "g5d8", "d4e5"],
    });
    expect(fact).toEqual({ kind: "loose-piece", piece: "knight", square: "g5", taker: "queen", moved: true });
  });

  it("mostra a recaptura do cavalo quando a troca de bispos é equilibrada", () => {
    const fact = describeMistake({
      ...base,
      fen: "rnbqkbnr/pppp1ppp/8/4p3/8/1P6/P1PPPPPP/RNBQKBNR w KQkq - 0 2",
      played: "c1a3", replyLine: ["f8a3","b1a3","d7d5"],
    });
    expect(fact).toEqual({kind: "worse-position", reply: "Bxa3", recapture: "Nxa3"});
    for (const coach of COACHES) expect(coach.explain(fact)).toContain("Nxa3");
  });

  it("distingue a peça solta da troca possível mesmo quando a linha é curta", () => {
    const fact = describeMistake({
      ...base,
      fen: "rnbqkbnr/pppp1ppp/8/4p3/8/5N2/PPPPPPPP/RNBQKB1R w KQkq - 0 1",
      played: "f3g5", replyLine: ["d8g5"],
    });
    expect(fact.kind).toBe("loose-piece");
    const exchange = describeMistake({
      ...base,
      fen: "rnbqkbnr/pppp1ppp/8/4p3/8/1P6/P1PPPPPP/RNBQKBNR w KQkq - 0 2",
      played: "c1a3", replyLine: ["f8a3"],
    });
    expect(exchange).toEqual({kind: "worse-position", reply: "Bxa3"});
  });

  it("dama trocada por peça que vale menos", () => {
    const fact = describeMistake({
      ...base,
      fen: "rn2kb1r/1b1p1p2/2p2qpn/pp1Pp3/1P2P2p/2P3P1/PB1Q1P1P/RN2KBNR w KQkq - 0 12",
      played: "d2h6",
      replyLine: ["f8h6", "g1f3", "a5b4"],
    });
    expect(fact).toEqual({ kind: "bad-trade", piece: "queen", square: "h6", taker: "bishop", moved: true });
  });

  it("garfo de cavalo no rei e na torre", () => {
    const fact = describeMistake({
      ...base,
      fen: "4k3/8/8/8/3n4/8/P6P/R3K3 w - - 0 1",
      played: "h2h3",
      replyLine: ["d4c2", "e1d2", "c2a1", "d2c1", "e8e7"],
    });
    expect(fact).toEqual({ kind: "fork", piece: "knight", square: "c2", targets: ["king", "rook"] });
  });

  it("mate perdido e mate permitido", () => {
    const fen = "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1";
    expect(
      describeMistake({ ...base, fen, before: 99_999, played: "h2h3", bestLine: ["a1a8"], replyLine: ["g8f8"] }),
    ).toEqual({ kind: "missed-mate", moves: 1 });
    expect(
      describeMistake({
        ...base,
        fen: "r5k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1",
        after: -99_999,
        played: "a1b1",
        replyLine: ["a8b8"],
      }),
    ).toMatchObject({ kind: "allowed-mate", moves: 1 });
  });

  it("peça que dava para ganhar", () => {
    const fact = describeMistake({
      ...base,
      after: 0,
      fen: "4k3/8/8/3r4/8/1B6/8/4K3 w - - 0 1",
      played: "b3c2",
      bestLine: ["b3d5", "e8e7", "e1e2"],
      replyLine: ["d5e5", "e1f2"],
    });
    expect(fact).toEqual({ kind: "missed-material", piece: "rook" });
  });

  it("os treinadores explicam tudo em até 60 palavras e com vozes diferentes", () => {
    const facts = [
      { kind: "missed-mate", moves: 1 },
      { kind: "allowed-mate", moves: 2, reply: "Qh4+" },
      { kind: "loose-piece", piece: "rook", square: "a1", taker: "bishop", moved: false },
      { kind: "loose-piece", piece: "queen", square: "d5", taker: "knight", moved: true },
      { kind: "bad-trade", piece: "queen", square: "h6", taker: "bishop", moved: true },
      { kind: "bad-trade", piece: "rook", square: "a1", taker: "knight", moved: false },
      { kind: "fork", piece: "knight", square: "c2", targets: ["rook", "rook"] },
      { kind: "lost-material", reply: "Bxf7+" },
      { kind: "missed-material", piece: "bishop" },
      { kind: "worse-position", reply: "" },
    ] as const;
    for (const fact of facts) {
      const texts = COACHES.map(({ explain }) => explain(fact));
      expect(new Set(texts).size).toBe(COACHES.length);
      for (const text of texts) {
        expect(text.split(" ").length).toBeLessThanOrEqual(60);
        expect(text).not.toMatch(/undefined|\bnull\b/);
      }
    }
  });
});

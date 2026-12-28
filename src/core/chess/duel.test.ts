import { describe, expect, it } from "vitest";
import { DUEL_IDS, DUELS, duelOutcomeOf, duelResultOf, withoutGivingPromotion } from "./duel";
import { createGame, legalMoves, parseEngineMove, playMove, type Game } from "./game";

function play(start: string, ...moves: string[]): Game {
  return moves.reduce((game, uci) => {
    const next = playMove(game, parseEngineMove(uci));
    if (!next) throw new Error(`lance ilegal: ${uci}`);
    return next;
  }, createGame(start));
}

const PAWNS = { player: "white", goal: "promote" } as const;
const MATE = { player: "white", goal: "mate" } as const;

describe("duelos", () => {
  it("começa com três peões e a vez de quem joga", () => {
    const game = createGame(DUELS.bishop.start);
    expect(duelResultOf(PAWNS, game)).toEqual({ kind: "playing", pawnsLeft: 3 });
    expect(legalMoves(game).some((move) => move.from === "c2")).toBe(true);
  });

  it("vence quem promove, com qualquer peça", () => {
    for (const piece of ["q", "n"]) {
      const game = play("4k3/P7/8/8/8/8/8/4K1b1 w - - 0 1", `a7a8${piece}`);
      expect(duelOutcomeOf(PAWNS, game)).toBe("win");
    }
  });

  it("vale também quando a Dama nova já deixa o rei sem lances", () => {
    const game = play("k7/7P/1K6/8/8/8/8/8 w - - 0 1", "h7h8q");
    expect(duelOutcomeOf(PAWNS, game)).toBe("win");
  });

  it("perde quem fica sem peões", () => {
    const game = play("4k3/8/8/8/2b5/8/4P3/K7 w - - 0 1", "a1b1", "c4e2");
    expect(duelResultOf(PAWNS, game)).toEqual({ kind: "no-pawns" });
    expect(duelOutcomeOf(PAWNS, game)).toBe("loss");
  });

  it("perde quem deixa a partida travar", () => {
    const dance = ["e1f1", "e8f8", "f1e1", "f8e8"];
    const game = play(DUELS.bishop.start, ...dance, ...dance);
    expect(duelResultOf(PAWNS, game)).toEqual({ kind: "held" });
    expect(duelOutcomeOf(PAWNS, game)).toBe("loss");
  });

  it("o Bispo para de se distrair quando um peão passa do meio", () => {
    const pushes = ["d2d4", "e8d8", "d4d5"];
    const distraction = (count: number) => DUELS.bishop.distraction!(play(DUELS.bishop.start, ...pushes.slice(0, count)));
    expect(distraction(1)).toBeGreaterThan(0.4);
    expect(distraction(3)).toBeLessThan(0.1);
  });

  it("perde quem vê o adversário promover primeiro", () => {
    const game = play("4k3/8/8/8/8/P7/2p5/4K3 b - - 0 1", "c2c1q");
    expect(duelResultOf(PAWNS, game)).toEqual({ kind: "outrun" });
  });

  it("mate também decide, para os dois lados", () => {
    const game = play("k7/8/1K6/8/8/P7/8/7R w - - 0 1", "h1h8");
    expect(duelOutcomeOf(PAWNS, game)).toBe("win");
    expect(duelResultOf({ ...PAWNS, player: "black" }, game)).toEqual({ kind: "mated" });
  });

  it("todo duelo começa com a vez de quem joga e peões dos dois ou de um lado", () => {
    for (const id of DUEL_IDS) {
      expect(duelResultOf(DUELS[id], createGame(DUELS[id].start)).kind).toBe("playing");
    }
  });

  it("no duelo de mate, promover ou ficar sem peões não decide", () => {
    const promoted = play("4k3/P7/8/8/8/8/8/4K1b1 w - - 0 1", "a7a8q");
    expect(duelResultOf(MATE, promoted)).toEqual({ kind: "playing", pawnsLeft: 0 });
    const mate = play("k7/8/1K6/8/8/8/8/7R w - - 0 1", "h1h8");
    expect(duelOutcomeOf(MATE, mate)).toBe("win");
  });

  it("o professor só se perde depois do livro", () => {
    const { distraction, start } = DUELS.theory;
    expect(distraction?.(createGame(start))).toBe(0);
    const late = { ...createGame(start), moves: Array(20).fill(null) };
    expect(distraction?.(late)).toBeGreaterThan(0);
  });

  it("aceita duelo de pretas", () => {
    const game = play("4k3/8/8/8/8/8/p7/4K1B1 b - - 0 1", "a2a1q");
    expect(duelOutcomeOf({ ...PAWNS, player: "black" }, game)).toBe("win");
    expect(duelOutcomeOf(PAWNS, game)).toBe("loss");
  });

  it("o rival não deixa coroar um peão só porque depois tomaria a Dama", () => {
    const fen = "7r/1P3pkp/6p1/8/8/8/5PPP/2n3K1 b - - 0 1";
    const moves = [{ move: "f7f5" }, { move: "h8b8" }];
    expect(withoutGivingPromotion(PAWNS, fen, moves)).toEqual([{ move: "h8b8" }]);
    expect(withoutGivingPromotion(MATE, fen, moves)).toEqual(moves);
    // Sem como evitar, ele joga o que puder.
    expect(withoutGivingPromotion(PAWNS, fen, moves.slice(0, 1))).toEqual([{ move: "f7f5" }]);
  });
});

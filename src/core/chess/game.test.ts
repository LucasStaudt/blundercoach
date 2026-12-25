import { describe, expect, it } from "vitest";
import { rewind,
  checkedKing,
  createGame,
  legalMoves,
  outcomeOf,
  parseEngineMove,
  playMove,
  resultOf,
  turnOf,
  type Game,
} from "./game";

function play(...moves: string[]): Game {
  return moves.reduce((game, uci) => {
    const next = playMove(game, parseEngineMove(uci));
    if (!next) throw new Error(`lance ilegal: ${uci}`);
    return next;
  }, createGame());
}

describe("partida", () => {
  it("começa com as brancas e 20 lances possíveis", () => {
    const game = createGame();
    expect(turnOf(game)).toBe("white");
    expect(legalMoves(game)).toHaveLength(20);
    expect(resultOf(game)).toEqual({ kind: "playing" });
  });

  it("recusa lance ilegal sem mudar a partida", () => {
    const game = createGame();
    expect(playMove(game, { from: "e2", to: "e5" })).toBeNull();
    expect(playMove(game, { from: "e7", to: "e5" })).toBeNull();
    expect(game.moves).toHaveLength(0);
  });

  it("escreve os lances na notação padrão", () => {
    const game = play("g1f3", "d7d5", "e2e4", "d5e4", "f1b5", "c7c6", "e1g1");
    expect(game.moves.map((move) => move.notation)).toEqual([
      "Nf3", "d5", "e4", "dxe4", "Bb5+", "c6", "O-O",
    ]);
  });

  it("aceita roque e captura en passant", () => {
    const game = play("e2e4", "a7a6", "e4e5", "d7d5", "e5d6");
    expect(game.moves.at(-1)?.notation).toBe("exd6");
    expect(game.fen).toContain("rnbqkbnr/1pp1pppp/p2P4/8/");
  });

  it("exige a escolha da peça na promoção", () => {
    const game = play("a2a4", "b7b5", "a4b5", "a7a6", "b5a6", "c8b7", "a6b7", "h7h6");
    expect(playMove(game, { from: "b7", to: "a8" })).toBeNull();
    const promoted = playMove(game, { from: "b7", to: "a8", promotion: "n" });
    expect(promoted?.moves.at(-1)?.notation).toBe("bxa8=N");
  });

  it("reconhece xeque e xeque-mate", () => {
    const game = play("f2f3", "e7e5", "g2g4", "d8h4");
    expect(checkedKing(game)).toBe("e1");
    expect(resultOf(game)).toEqual({ kind: "checkmate", winner: "black" });
  });

  it("reconhece rei afogado", () => {
    const game = play(
      "e2e3", "a7a5", "d1h5", "a8a6", "h5a5", "h7h5", "h2h4", "a6h6", "a5c7", "f7f6",
      "c7d7", "e8f7", "d7b7", "d8d3", "b7b8", "d3h7", "b8c8", "f7g6", "c8e6",
    );
    expect(resultOf(game)).toEqual({ kind: "stalemate" });
  });

  it("reconhece empate por repetição", () => {
    const dance = ["g1f3", "g8f6", "f3g1", "f6g8"];
    expect(resultOf(play(...dance))).toEqual({ kind: "playing" });
    expect(resultOf(play(...dance, ...dance))).toEqual({ kind: "repetition" });
  });

  it("diz o resultado do lado de quem joga", () => {
    const mate = play("f2f3", "e7e5", "g2g4", "d8h4");
    expect(outcomeOf(mate, "black")).toBe("win");
    expect(outcomeOf(mate, "white")).toBe("loss");
    expect(outcomeOf(createGame(), "white")).toBeNull();
  });

  it("começa de outra posição e continua dela", () => {
    const game = createGame("4k3/8/8/8/8/8/4P3/4K3 w - - 0 1");
    const next = playMove(game, { from: "e2", to: "e4" });
    expect(next && playMove(next, { from: "e8", to: "e7" })?.fen).toBe(
      "8/4k3/8/8/4P3/8/8/4K3 w - - 1 2",
    );
  });

  it("volta para um lance anterior e continua dali", () => {
    const moves = [["e2", "e4"], ["e7", "e5"], ["g1", "f3"]];
    const game = moves.reduce((current, [from, to]) => playMove(current, { from, to })!, createGame());
    const back = rewind(game, 1);
    expect(back.moves.map(({ notation }) => notation)).toEqual(["e4"]);
    expect(playMove(back, { from: "c7", to: "c5" })?.moves).toHaveLength(2);
  });
});

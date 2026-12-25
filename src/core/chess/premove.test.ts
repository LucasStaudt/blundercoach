import { describe, expect, it } from "vitest";
import { createGame, parseEngineMove, playMove, type Color, type Game } from "./game";
import { playPremove, premoveOptions } from "./premove";

function play(...moves: string[]): Game {
  return moves.reduce((game, uci) => {
    const next = playMove(game, parseEngineMove(uci));
    if (!next) throw new Error(`lance ilegal: ${uci}`);
    return next;
  }, createGame());
}

const targets = (game: Game, player: Color, from: string) =>
  premoveOptions(game, player)
    .filter((move) => move.from === from)
    .map((move) => move.to)
    .sort();

describe("premove", () => {
  it("segue o jeito de cada peça andar, mesmo com o caminho ocupado", () => {
    const game = play("e2e4");
    expect(targets(game, "white", "g1")).toEqual(["e2", "f3", "h3"]);
    expect(targets(game, "white", "f1")).toEqual(["a6", "b5", "c4", "d3", "e2", "g2", "h3"]);
    expect(targets(game, "white", "d2")).toEqual(["c3", "d3", "d4", "e3"]);
    expect(targets(game, "white", "e4")).toEqual(["d5", "e5", "f5"]);
    expect(targets(game, "white", "e1")).toEqual(["c1", "d1", "d2", "e2", "f1", "f2", "g1"]);
  });

  it("vale para as pretas e só oferece as peças de quem joga", () => {
    const game = createGame();
    expect(targets(game, "black", "e7")).toEqual(["d6", "e5", "e6", "f6"]);
    expect(targets(game, "black", "e2")).toEqual([]);
  });

  it("não oferece roque para quem já mexeu o rei", () => {
    const game = play("e2e4", "e7e5", "e1e2", "a7a6", "e2e1", "a6a5", "h2h3");
    expect(targets(game, "white", "e1")).not.toContain("g1");
  });

  it("joga o lance marcado se ele valer depois da resposta", () => {
    const captured = play("e2e4", "d7d5");
    expect(playPremove(captured, { from: "e4", to: "d5" })?.moves.at(-1)?.notation).toBe("exd5");
    const other = play("e2e4", "e7e5");
    expect(playPremove(other, { from: "e4", to: "d5" })).toBeNull();
  });

  it("transforma o peão em Dama", () => {
    const game = play("a2a4", "b7b5", "a4b5", "a7a6", "b5a6", "h7h6", "a6a7", "h6h5");
    expect(playPremove(game, { from: "a7", to: "b8" })?.moves.at(-1)?.notation).toBe("axb8=Q");
  });
});

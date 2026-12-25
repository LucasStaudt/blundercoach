import { expect, it } from "vitest";
import { positionsOf } from "../chess/game";
import { readPgn } from "./pgn";

it("lê nomes, lances e comentários de relógio", () => {
  const found = readPgn(
    '[White "ana"]\n[Black "bia"]\n[Result "0-1"]\n\n1. f3 {[%clk 0:10:00]} 1... e5 {[%clk 0:09:58]} 2. g4 Qh4# 0-1',
  )!;
  expect([found.white, found.black]).toEqual(["ana", "bia"]);
  expect(found.game.moves.map(({ notation }) => notation)).toEqual(["f3", "e5", "g4", "Qh4#"]);
  expect(positionsOf(found.game).at(-1)).toBe(found.game.fen);
});

it("recusa texto que não é partida", () => {
  expect(readPgn("oi, tudo bem?")).toBeNull();
  expect(readPgn("")).toBeNull();
});

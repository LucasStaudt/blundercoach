import { describe, expect, it } from "vitest";
import { createGame, playMove } from "../chess/game";
import { mergeProgress } from "../progress/merge";
import { award, EMPTY_PROGRESS, parseProgress } from "../progress/progress";
import type { Mistake } from "./analysis";
import type { Fact } from "./facts";
import { EMPTY_COACH, findHabits, gameId, recordAnswer, recordReading, type CoachProgress } from "./habits";

const LOOSE: Fact = { kind: "loose-piece", piece: "knight", square: "e5", taker: "pawn", moved: true };
const VAGUE: Fact = { kind: "worse-position", reply: "Nf3" };

function mistake(ply: number, fact: Fact): Mistake {
  return { ply, fact, fen: "", played: { from: "e2", to: "e4", notation: "e4" }, good: [], difficulty: 1000 };
}

function readAll(games: Mistake[][]): CoachProgress {
  return games.reduce((coach, mistakes, index) => recordReading(coach, `g${index}`, mistakes, index), EMPTY_COACH);
}

describe("hábitos", () => {
  it("só fala em hábito com partidas suficientes e erro repetido", () => {
    const two = [[mistake(4, LOOSE)], [mistake(6, LOOSE)]];
    expect(findHabits(readAll(two))).toEqual([]);
    expect(findHabits(readAll([...two, []]))).toEqual([{ kind: "loose-piece", games: 2 }]);
  });

  it("conta partidas, não erros, e deixa o tipo vago por último", () => {
    const coach = readAll([[mistake(4, VAGUE)], [mistake(4, VAGUE), mistake(8, LOOSE), mistake(9, LOOSE)], [mistake(4, VAGUE), mistake(6, LOOSE)]]);
    expect(findHabits(coach)).toEqual([
      { kind: "loose-piece", games: 2 },
      { kind: "worse-position", games: 3 },
    ]);
  });

  it("ler a mesma partida de novo não conta em dobro nem esquece a resposta", () => {
    const once = recordAnswer(readAll([[mistake(4, LOOSE)]]), "g0", mistake(4, LOOSE), true, 1000, 9);
    const twice = recordReading(once, "g0", [mistake(4, LOOSE)], 50);
    expect(twice.games).toEqual([{ id: "g0", at: 50, mistakes: [{ ply: 4, kind: "loose-piece", solved: true }] }]);
  });

  it("só a primeira resposta mexe no rating", () => {
    const read = readAll([[mistake(4, LOOSE)]]);
    const right = recordAnswer(read, "g0", mistake(4, LOOSE), true, 1000, 9);
    expect(right.rating!.value).toBeGreaterThan(1000);
    expect(recordAnswer(read, "g0", mistake(4, LOOSE), false, 1000, 9, true).rating).toBe(read.rating);
    expect(recordAnswer(right, "g0", mistake(4, LOOSE), false, 1000, 9)).toBe(right);
    expect(recordAnswer(read, "g0", mistake(4, LOOSE), true, null, 9).rating).toBeNull();
  });

  it("dá identidades diferentes a partidas e lados diferentes", () => {
    const game = playMove(createGame(), { from: "e2", to: "e4" })!;
    expect(gameId(game, "white")).not.toBe(gameId(game, "black"));
    expect(gameId(game, "white")).not.toBe(gameId(playMove(createGame(), { from: "d2", to: "d4" })!, "white"));
  });

  it("volta igual depois de salvo, mesmo com os campos em outra ordem, e junta dois aparelhos", () => {
    const read = readAll([[mistake(4, LOOSE)], []]);
    const here = award(EMPTY_PROGRESS, {
      ...EMPTY_PROGRESS,
      coach: recordAnswer(read, "g0", mistake(4, LOOSE), true, 1000, 9),
    });
    const shuffled = JSON.stringify(here, (_key, value) =>
      value && typeof value === "object" && !Array.isArray(value)
        ? Object.fromEntries(Object.entries(value).reverse())
        : value,
    );
    expect(JSON.stringify(parseProgress(shuffled))).toBe(JSON.stringify(here));
    expect(here.coach.history).toEqual([{ at: 9, rating: Math.round(here.coach.rating!.value) }]);
    const there = { ...EMPTY_PROGRESS, coach: recordReading(read, "g9", [], 90) };
    const merged = mergeProgress(there, here);
    expect(merged.coach.games.map(({ id }) => id)).toEqual(["g0", "g1", "g9"]);
    expect(merged.coach.games[0].mistakes[0].solved).toBe(true);
    expect(merged.coach.history).toEqual(here.coach.history);
    expect(merged.coach.rating).toEqual(here.coach.rating);
    expect(parseProgress('{"version":1,"coach":{"rating":{},"games":[null,{"id":"x","at":1,"mistakes":[{"ply":1,"kind":"?"}]}]}}').coach).toEqual({
      rating: null,
      history: [],
      games: [{ id: "x", at: 1, mistakes: [] }],
    });
  });
});

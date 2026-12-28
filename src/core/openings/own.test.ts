import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Color, Outcome } from "../chess/game";
import type { OwnGame } from "../coach/notebook";
import { unpackBook } from "./book";
import { openingReply, ownMoves, usualMove, weakLines } from "./own";
import { COURSES, nextQuestion, type Course } from "./training";

const book = unpackBook(JSON.parse(readFileSync("public/openings.json", "utf8")));
let count = 0;
const games = (times: number, player: Color, outcome: Outcome, line: string): OwnGame[] =>
  Array.from({ length: times }, () => ({ id: `g${count++}`, at: count, player, outcome, line: line.split(" ") }));

describe("aberturas da própria pessoa", () => {
  it("conta por lance e por lado, e junta ordens diferentes", () => {
    const own = [
      ...games(2, "white", "win", "e4 c5 Nf3 d6"),
      ...games(1, "white", "loss", "Nf3 c5 e4 e6"),
      ...games(1, "white", "draw", "e4 c5 Nf3 d6"),
      ...games(3, "black", "win", "e4 c5 Nf3 d6"),
    ];
    const after = ownMoves(book, own, ["e4", "c5", "Nf3"], "white");
    expect(after.get("d6")).toEqual({ games: 3, wins: 2, draws: 1 });
    expect(after.get("e6")).toEqual({ games: 1, wins: 0, draws: 0 });
    expect(usualMove(after)).toEqual({ move: "d6", times: 3, of: 4 });
    expect(usualMove(new Map())).toBeNull();
  });

  it("aponta a linha em que a pessoa perde, e não o azar de poucas partidas", () => {
    const own = [
      ...games(7, "white", "loss", "e4 c6 d4 d5"),
      ...games(1, "white", "win", "e4 c6 d4 d5"),
      ...games(5, "white", "win", "e4 e5 Nf3 Nc6"),
      ...games(4, "white", "loss", "e4 e5 Nf3 Nc6"),
      ...games(2, "white", "loss", "e4 e6 d4 d5"),
    ];
    const weak = weakLines(book, own);
    expect(weak).toHaveLength(1);
    expect(weak[0]).toMatchObject({ side: "white", name: "Caro-Kann Defense", tally: { games: 8, wins: 1 } });
    expect(weakLines(book, [])).toEqual([]);
    // Só empates não é uma abertura fraca.
    expect(weakLines(book, games(9, "white", "draw", "e4 c6 d4 d5"))).toEqual([]);
  });

  it("o treinador joga o que dá mais trabalho, ou um lance comum quando não sabe", () => {
    const own = [...games(6, "white", "loss", "e4 c6 d4 d5"), ...games(5, "white", "win", "e4 e5 Nf3 Nc6")];
    expect(openingReply(book, own, ["e4"], "white")).toEqual({ move: "c6", tally: { games: 6, wins: 0, draws: 0 } });
    expect(openingReply(book, [], ["e4"], "white", () => 0)).toEqual({ move: "e5", tally: null });
    expect(openingReply(book, [], ["e4", "c5", "h4", "h5", "Rh3"], "white")).toBeNull();
  });

  it("o treino pergunta primeiro o que mais derruba a pessoa", () => {
    const own = games(5, "white", "loss", "e4 c6 d4 d5");
    const course = COURSES[0];
    expect(nextQuestion(book, [], course, 0, (path) => ownMoves(book, own, path, "white"))!.path).toEqual(["e4", "c6"]);
    expect(nextQuestion(book, [], course, 0)!.path).toEqual(["e4", "e5"]);
  });

  it("o treino de uma linha fica nela", () => {
    const line: Course = { id: "x", side: "black", first: "e4", name: "x", line: ["e4", "c5", "Nf3"] };
    expect(nextQuestion(book, [], line, 0)).toEqual({ path: ["e4", "c5", "Nf3"], review: false });
    const answers = [
      { path: "e4 c5 Nf3", move: "d6", streak: 1, at: 10 },
      { path: "e4", move: "e5", streak: 0, at: 0 },
    ];
    expect(nextQuestion(book, answers, line, 20)!.path.slice(0, 4)).toEqual(["e4", "c5", "Nf3", "d6"]);
  });
});

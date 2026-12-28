import { describe, expect, it } from "vitest";
import { createGame, playNotation, type Game } from "../chess/game";
import type { Mistake } from "./analysis";
import {
  answerChallenge, answerSlip, dayOf, EMPTY_NOTEBOOK, keepOwnGames, keepSlips, keepThought, keepTrials, ownGame,
  parseNotebook, todaysChallenge, usualThought, type Notebook,
} from "./notebook";

const DAY = 86_400_000;
const NOW = new Date(2027, 0, 10, 12);
const later = (days: number) => new Date(NOW.getTime() + days * DAY);
const FEN = createGame().fen;
const mistake = (ply: number, kind: "fork" | "loose-piece" = "loose-piece"): Mistake => ({
  ply, fen: FEN, played: { from: "g2", to: "g4", notation: "g4" }, good: ["e2e4", "d2d4"], difficulty: 900,
  fact: kind === "fork"
    ? { kind, piece: "knight", square: "c2", targets: ["king", "rook"] }
    : { kind, piece: "pawn", square: "g4", taker: "bishop", moved: true },
});
const play = (...moves: string[]) =>
  moves.reduce<Game>((game, move) => playNotation(game, move)!, createGame());

describe("caderno do treinador", () => {
  it("o dia vira à meia-noite da pessoa", () => {
    expect(dayOf(new Date(2027, 0, 11, 0, 1)) - dayOf(new Date(2027, 0, 10, 23, 59))).toBe(1);
  });

  it("não guarda o mesmo erro duas vezes, e o que acabou de ser visto só volta amanhã", () => {
    const once = keepSlips(EMPTY_NOTEBOOK, "a", [mistake(4)], NOW, true);
    expect(keepSlips(once, "a", [mistake(4)], later(1), false)).toBe(once);
    expect(todaysChallenge(once, null, NOW)).toBeNull();
    expect(todaysChallenge(once, null, later(1))!.slips).toEqual([{ id: "a 4", right: null }]);
  });

  it("o desafio põe o ponto fraco primeiro e mistura as partidas", () => {
    let book = keepSlips(EMPTY_NOTEBOOK, "a", [mistake(4), mistake(6), mistake(8)], NOW, false);
    book = keepSlips(book, "b", [mistake(4), mistake(10, "fork")], later(0.01), false);
    expect(todaysChallenge(book, "fork", NOW)!.slips.map(({ id }) => id)).toEqual(["b 10", "a 4", "a 6"]);
  });

  it("acerto demora mais a voltar, erro volta no dia seguinte, e cada desafio conta uma vez", () => {
    let book: Notebook = keepSlips(EMPTY_NOTEBOOK, "a", [mistake(4), mistake(6)], NOW, false);
    const first = todaysChallenge(book, null, NOW)!;
    book = answerChallenge(book, first, "a 4", true, NOW);
    expect(book.challenges).toBe(0);
    book = answerChallenge(book, book.challenge!, "a 6", false, NOW);
    expect(answerChallenge(book, book.challenge!, "a 6", true, NOW)).toBe(book);
    expect(book.challenges).toBe(1);
    // Terminou: o de hoje continua o mesmo, e o de amanhã só traz o que errou.
    expect(todaysChallenge(book, null, NOW)).toEqual(book.challenge);
    expect(todaysChallenge(book, null, later(1))!.slips.map(({ id }) => id)).toEqual(["a 6"]);
    const due = (notebook: Notebook) => notebook.slips[0].due - dayOf(NOW);
    expect(due(book)).toBe(3);
    expect(due(answerSlip(book, "a 4", true, NOW))).toBe(7);
  });

  it("só diz o que a pessoa costuma pensar com respostas suficientes e sem empate", () => {
    const tell = (...thoughts: ("unseen" | "plan")[]) =>
      usualThought(thoughts.reduce((book, thought, at) => keepThought(book, thought, at), EMPTY_NOTEBOOK));
    expect(tell("unseen", "unseen", "unseen")).toBeNull();
    expect(tell("unseen", "unseen", "plan", "plan")).toBeNull();
    expect(tell("unseen", "unseen", "unseen", "plan")).toEqual({ thought: "unseen", times: 3, of: 4 });
  });

  it("volta igual depois de salvo, e larga o que estiver estragado", () => {
    let book = keepSlips(EMPTY_NOTEBOOK, "a", [mistake(4), mistake(6, "fork")], NOW, false);
    book = keepTrials(book, [{ at: 1, kind: "fork", passed: true }]);
    book = keepThought(book, "plan", 2);
    book = keepOwnGames(book, [ownGame("a", play("e4", "e5", "Nf3"), "white", "win", 3)]);
    book = answerChallenge(book, todaysChallenge(book, null, NOW)!, "a 4", true, NOW);
    expect(parseNotebook(JSON.stringify(book))).toEqual(book);

    const [slip] = book.slips;
    const broken = {
      slips: [
        null,
        { ...slip, id: 5 },
        { ...slip, mistake: { ...slip.mistake, fen: "nada" } },
        { ...slip, mistake: { ...slip.mistake, good: ["e2e5"] } },
        { ...slip, mistake: { ...slip.mistake, good: [] } },
        { ...slip, mistake: { ...slip.mistake, played: { from: "a1", to: "h8", notation: "Rh8" } } },
      ],
      trials: [{ at: -1 }, null], thoughts: "x", games: [{ id: "a", at: 1, player: "red" }],
      challenge: { day: 1, slips: [] }, challenges: 1e99,
    };
    expect(parseNotebook(JSON.stringify(broken))).toEqual(EMPTY_NOTEBOOK);
    expect(parseNotebook("{")).toEqual(EMPTY_NOTEBOOK);
    expect(parseNotebook(null)).toEqual(EMPTY_NOTEBOOK);
  });

  it("cheio, larga primeiro o que já foi aprendido e cabe no navegador", () => {
    let book = keepSlips(EMPTY_NOTEBOOK, "known", [mistake(0)], NOW, false);
    book = answerSlip(book, "known 0", true, NOW);
    for (let game = 0; game < 80; game++) book = keepSlips(book, `game${game}`, [mistake(2)], later(1 + game), false);
    expect(book.slips).toHaveLength(60);
    expect(book.slips.some(({ game }) => game === "known")).toBe(false);
    expect(JSON.stringify(book).length).toBeLessThan(100_000);
  });
});

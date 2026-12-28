import { describe, expect, it } from "vitest";
import { LEVELS } from "../engine/levels";
import { levelOf, POINTS, pointsBetween } from "./level";
import { mergeProgress } from "./merge";
import { award, chooseStart, EMPTY_PROGRESS, parseProgress, recordGame, recordMarks, type Progress } from "./progress";

const start = chooseStart(EMPTY_PROGRESS, 800);
const played = (progress: Progress, outcome: "win" | "loss", at: number) =>
  award(progress, recordGame(progress, LEVELS[1], outcome, at));

describe("nível geral", () => {
  it("sobe com os pontos, pedindo um pouco mais a cada nível", () => {
    expect(levelOf(0)).toMatchObject({ number: 1, done: 0, size: 20, rank: { name: "Pawn" } });
    expect(levelOf(19).number).toBe(1);
    expect(levelOf(20)).toMatchObject({ number: 2, done: 0, size: 40 });
    expect(levelOf(200)).toMatchObject({ number: 5, rank: { name: "Knight" } });
  });

  it("não cai quando a pessoa perde", () => {
    const won = played(start, "win", 1);
    expect(won.points).toBe(POINTS.game + POINTS.win + POINTS.mark);
    const lost = played(won, "loss", 2);
    expect(lost.rating!.value).toBeLessThan(won.rating!.value);
    expect(lost.points).toBe(won.points + POINTS.game);
  });

  it("continua contando depois que o histórico é cortado", () => {
    let progress = start;
    for (let at = 1; at <= 520; at++) progress = played(progress, "loss", at);
    expect(progress.games.length).toBe(500);
    expect(progress.points).toBe(520 * POINTS.game);
  });

  it("conta cada acerto uma vez no treinador, nas aberturas e no Road To GM", () => {
    const mistake = { ply: 4, kind: "loose-piece", solved: null } as const;
    const read: Progress = { ...start, coach: { rating: null, history: [], games: [{ id: "a", at: 1, mistakes: [mistake] }] } };
    const solved: Progress = { ...read, coach: { rating: null, history: [], games: [{ id: "a", at: 1, mistakes: [{ ...mistake, solved: true }] }] } };
    expect(pointsBetween(read, solved)).toBe(POINTS.exercise);
    expect(pointsBetween(solved, solved)).toBe(0);

    const answer = { path: "e4 e5", move: "Nf3", streak: 1, at: 1 };
    const known: Progress = { ...start, openings: [answer] };
    expect(pointsBetween(start, known)).toBe(POINTS.opening);
    expect(pointsBetween(known, { ...start, openings: [{ ...answer, streak: 0 }] })).toBe(0);

    expect(pointsBetween(start, { ...start, road: { hero: null, won: ["kid"] } })).toBe(POINTS.duel);
  });

  it("dá pontos pelo que já existia antes de haver níveis e não soma em dobro ao juntar aparelhos", () => {
    const old = recordMarks(recordGame(start, LEVELS[1], "win", 1), "learner", 3);
    const read = parseProgress(JSON.stringify({ ...old, points: undefined }));
    expect(read.points).toBe(POINTS.game + POINTS.win + 3 * POINTS.mark);
    expect(mergeProgress(read, read).points).toBe(read.points);
    expect(mergeProgress({ ...read, points: 900 }, read).points).toBe(900);
  });
});

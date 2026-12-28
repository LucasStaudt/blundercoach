import { describe, expect, it } from "vitest";
import { estimateHistory, estimateRating, GAMES_FOR_ESTIMATE, measureForm, mergeForm, parseForm, recordForm, type FormGame } from "./form";

const games = (count: number, loss: number): FormGame[] =>
  Array.from({ length: count }, (_, at) => ({ id: `${loss}-${at}`, at, moves: 30, loss }));

describe("estimativa do computador", () => {
  it("mede só os lances de quem se avalia, e lance bom não perde nada", () => {
    expect(measureForm([0, 0, 0, 0], true)).toEqual({ moves: 2, loss: 0 });
    const blunder = measureForm([0, -900, -900], true);
    expect(blunder.moves).toBe(1);
    expect(blunder.loss).toBeGreaterThan(0.4);
    // O mesmo erro, visto como lance do adversário.
    expect(measureForm([0, -900, -900], false)).toEqual({ moves: 1, loss: 0 });
    expect(measureForm([0], true)).toEqual({ moves: 0, loss: 0 });
  });

  it("espera partidas suficientes e depois sobe com a qualidade", () => {
    expect(estimateRating(games(GAMES_FOR_ESTIMATE - 1, 0.03))).toBeNull();
    const [weak, middle, strong] = [0.08, 0.04, 0.02].map((loss) => estimateRating(games(10, loss))!);
    expect(weak.rating).toBeLessThan(middle.rating);
    expect(middle.rating).toBeLessThan(strong.rating);
    expect(middle.low).toBeLessThan(middle.rating);
    expect(middle.high).toBeGreaterThan(middle.rating);
    expect(estimateRating(games(10, 0))!.rating).toBeLessThanOrEqual(2400);
    expect(estimateRating(games(10, 1))!.rating).toBeGreaterThanOrEqual(100);
  });

  it("fica mais certa com mais partidas e acompanha quem melhora", () => {
    const width = (count: number) => {
      const { low, high } = estimateRating(games(count, 0.04))!;
      return high - low;
    };
    expect(width(20)).toBeLessThan(width(5));
    const better = [...games(20, 0.08), ...games(20, 0.02).map((game) => ({ ...game, at: game.at + 100 }))];
    const history = estimateHistory(better);
    expect(history).toHaveLength(better.length - GAMES_FOR_ESTIMATE + 1);
    expect(history.at(-1)!.rating).toBe(estimateRating(games(20, 0.02))!.rating);
  });

  it("não conta duas vezes, ignora partida curta e aguenta dado estragado", () => {
    const [game] = games(1, 0.05);
    const once = recordForm([], game);
    expect(recordForm(once, { ...game, at: 9 })).toBe(once);
    expect(recordForm([], { ...game, moves: 4 })).toEqual([]);
    expect(mergeForm(once, once)).toEqual(once);
    expect(parseForm([game, { ...game, loss: "x" }, null, { ...game, loss: 3 }])).toEqual([game]);
    expect(parseForm("nada")).toEqual([]);
  });
});

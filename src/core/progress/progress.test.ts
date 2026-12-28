import { describe, expect, it } from "vitest";
import { LEVELS } from "../engine/levels";
import { mergeProgress } from "./merge";
import { award, chooseStart, EMPTY_PROGRESS, parseProgress, recordGame, recordMarks, recordPowersGame } from "./progress";

const club = LEVELS[3];
const started = chooseStart(EMPTY_PROGRESS, 1200);

describe("progresso", () => {
  it("guarda a partida e o rating novo", () => {
    const after = recordGame(started, club, "win", 5);
    expect(after.rating!.value).toBeGreaterThan(1200);
    expect(after.games).toEqual([
      { at: 5, level: "club", outcome: "win", rating: Math.round(after.rating!.value) },
    ]);
    expect(after.marks).toEqual({ club: 1 });
  });

  it("perder não rende marca, e as marcas nunca diminuem", () => {
    expect(recordGame(started, club, "loss", 5).marks).toEqual({});
    const three = recordMarks(started, "club", 3);
    expect(recordGame(three, club, "win", 5).marks).toEqual({ club: 3 });
  });

  it("não conta partida antes de a pessoa escolher o ponto de partida", () => {
    expect(recordGame(EMPTY_PROGRESS, club, "win", 5)).toBe(EMPTY_PROGRESS);
  });

  it("lê o progresso de quem jogou com os poderes antigos, sem o rating deles e sem perder pontos", () => {
    const old = { ...started, elements: undefined, powers: { rating: started.rating, games: [{ at: 1, level: "club", outcome: "win", rating: 900 }] }, points: 15 };
    const parsed = parseProgress(JSON.stringify(old));
    expect(parsed.elements).toEqual({ rating: null, games: [] });
    expect(parsed.rating).toEqual(started.rating);
    expect(parsed.points).toBe(15);
    // Juntar com a conta também não tira nada.
    expect(mergeProgress(parsed, EMPTY_PROGRESS).points).toBe(15);
    expect(mergeProgress(EMPTY_PROGRESS, parsed).points).toBe(15);
  });

  it("dá ao modo Powers um rating só dele, que parte do rating do Play", () => {
    const after = recordPowersGame(started, club, "win", 5);
    expect(after.rating).toBe(started.rating);
    expect(after.games).toEqual([]);
    expect(after.elements.rating!.value).toBeGreaterThan(1200);
    expect(after.elements.games).toHaveLength(1);
    const later = recordGame(after, club, "loss", 6);
    expect(later.elements).toBe(after.elements);
    expect(recordPowersGame(EMPTY_PROGRESS, club, "win", 5).elements.games).toEqual([]);
    expect(award(started, after).points).toBeGreaterThan(started.points);
  });

  it("volta igual depois de salvo", () => {
    const played = recordPowersGame(recordGame(started, club, "draw", 5), club, "loss", 6);
    const saved = award(started, { ...played, form: [{ id: "a", at: 5, moves: 30, loss: 0.04 }] });
    expect(parseProgress(JSON.stringify(saved))).toEqual(saved);
  });

  it("aguenta dados apagados ou estragados", () => {
    expect(parseProgress(null)).toEqual(EMPTY_PROGRESS);
    expect(parseProgress("{oi")).toEqual(EMPTY_PROGRESS);
    expect(parseProgress('{"version":1,"rating":{"value":"x"},"games":[null],"marks":{"club":9}}')).toEqual(
      EMPTY_PROGRESS,
    );
  });
});

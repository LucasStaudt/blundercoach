import { describe, expect, it } from "vitest";
import { LEVELS } from "../engine/levels";
import { award, chooseStart, EMPTY_PROGRESS, parseProgress, recordGame, recordMarks } from "./progress";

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

  it("volta igual depois de salvo", () => {
    const saved = award(started, recordGame(started, club, "draw", 5));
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

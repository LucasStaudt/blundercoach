import { describe, expect, it } from "vitest";
import { createGame, playNotation } from "../chess/game";
import { EMPTY_COACH, gameId } from "./habits";
import { answerSlip, keepSlips, EMPTY_NOTEBOOK, parseNotebook, type Notebook, type OwnGame } from "./notebook";
import { levelFor, type Training } from "./training";
import { chapterInvite, duelResult, recall, rivalGreeting, pastSnapshot, rememberedMove, rivalPlan, trends } from "./rival";

const coach = {
  ...EMPTY_COACH,
  games: Array.from({length: 6}, (_, at) => ({
    id: String(at), at,
    mistakes: at < 4 ? [1, 3].map(ply => ({ kind: "fork" as const, ply, solved: null })) : [],
  })),
};
const book: Notebook = {
  ...EMPTY_NOTEBOOK,
  rivalry: [{ at: 1, chapter: 1, focus: "loose-piece", outcome: "win" }],
  badges: ["fork"],
  daily: {date: "2026-12-25", scores: [true, false]},
};

describe("Victor", () => {
  const mistake = {
    ply: 0, difficulty: 600, fen: createGame().fen,
    played: { from: "g2", to: "g4", notation: "g4" },
    good: ["e2e4"], fact: { kind: "lost-material" as const, reply: "e5" },
  };
  const duel: Training = {
    game: playNotation(createGame(), "g4")!, player: "white", level: levelFor(600,"even"),
    focus: ["fork"], tests: [], stops: [
      {mistake, end: "passed-over", loss: 0.6},
      {mistake: {...mistake, ply: 2}, end: "passed-over", loss: 0.2},
    ],
  };
  const entry = duelResult(duel, 2, 12);
  const saved = keepSlips({...EMPTY_NOTEBOOK, rivalry:[entry]}, gameId(duel.game, duel.player), [mistake], new Date(12), true);

  it("lembra o erro de maior impacto depois de recarregar e reconhece a correção", () => {
    const loaded = parseNotebook(JSON.stringify(saved));
    expect(recall(loaded)?.mistake).toEqual(mistake);
    expect(rivalGreeting(loaded)).toContain("g4");
    const id = entry.memory!.id;
    expect(answerSlip(loaded, id, false, new Date()).rivalry[0].memory?.solved).toBe(false);
    const corrected = answerSlip(loaded, id, true, new Date());
    expect(rivalGreeting(parseNotebook(JSON.stringify(corrected)))).toContain("fixed move 1");
    expect(corrected.badges).toEqual([]);
    expect(corrected.rivalry[0].outcome).toBe("loss");
  });

  it("prioriza o erro da derrota até a correção sem inventar uma fraqueza", () => {
    const sample = {...coach, games: [{id:"old",at:0,mistakes:[{kind:"lost-material" as const, ply:0, solved:null}]},...coach.games]};
    expect(rivalPlan(sample, saved).focus[0]).toBe("lost-material");
    expect(rivalPlan(sample, answerSlip(saved,entry.memory!.id,true,new Date())).focus[0]).toBe("fork");
    expect(rivalPlan(coach,saved).focus[0]).toBe("fork");
  });

  it("preserva o placar se a posição expirou ou se o vínculo veio corrompido", () => {
    expect(recall({...saved, slips:[]})).toBeUndefined();
    expect(rivalGreeting({...saved,slips:[]})).not.toContain("g4");
    const loaded = parseNotebook(JSON.stringify({...saved,rivalry:[{...entry,memory:{id:[],solved:1}}]}));
    expect(loaded.rivalry[0].memory).toBeUndefined();
    expect(chapterInvite(2,loaded)).toBe(false);
    expect(duelResult({...duel,stops:[]},1,10).memory).toBeUndefined();
  });

  it("oferece revanche, muda o foco depois de vitória e volta no próximo capítulo", () => {
    expect(chapterInvite(1, EMPTY_NOTEBOOK)).toBe(true);
    expect(chapterInvite(1, book)).toBe(false);
    expect(chapterInvite(2, book)).toBe(true);
    expect(rivalPlan(EMPTY_COACH, EMPTY_NOTEBOOK).focus[0]).toBe("loose-piece");
    expect(rivalPlan(EMPTY_COACH, book).focus[0]).toBe("bad-trade");
    expect(rivalPlan(coach, book).focus[0]).toBe("fork");
  });

  it("mantém cadernos antigos e recupera os dados locais novos", () => {
    expect(parseNotebook(JSON.stringify(book))).toEqual(book);
    expect(parseNotebook(JSON.stringify({ ...EMPTY_NOTEBOOK, rivalry: undefined, badges: undefined, daily: undefined }))).toEqual(EMPTY_NOTEBOOK);
  });

  it("conta cada erro uma vez por partida e espera por dois grupos de três", () => {
    expect(trends({...coach, games: coach.games.slice(1)})).toBeNull();
    expect(trends(coach)).toEqual({size: 3, rows: [{kind: "fork", before: 3, now: 1}]});
  });

  it("usa só o rating e as aberturas disponíveis na data escolhida e respeita a cor", () => {
    const games = [1, 30].map(at => ({at, rating: 800 + at, level: "club" as const, outcome: "win" as const}));
    const line: OwnGame = { at: 1, player: "white", line: ["e4"], outcome: "win", id: "one" };
    expect(pastSnapshot(games, [], 0)).toBeNull();
    const past = pastSnapshot(games, [line, {...line, at: 20, line: ["d4"]}], 10);
    expect(past?.rating).toBe(801);
    expect(past?.lines).toEqual([line]);
    expect(rememberedMove(past!.lines, createGame())).toBe("e4");
    expect(rememberedMove([{...line, player: "black"}], createGame())).toBeUndefined();
  });
});

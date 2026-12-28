import { describe, expect, it } from "vitest";
import { DUEL_IDS } from "../chess/duel";
import { FACT_KINDS } from "../coach/facts";
import { LEVELS } from "../engine/levels";
import { award, EMPTY_PROGRESS, parseProgress, recordGame, recordPowersGame, type Progress } from "../progress/progress";
import { mergeProgress } from "../progress/merge";
import { startRating } from "../progress/glicko";
import { topOf } from "../road/rankings";
import { winDuel } from "../road/road";
import { newSets, SETS } from "../skins/skins";
import { FAMOUS } from "../tactics/famous";
import { BADGES, closest, isEarned, type BadgeId } from "./badges";
import { dayOf, isNew, keepUp, playedOn, recordDaily, seeBadges } from "./record";

const DAY = 86_400_000;
const START = Date.UTC(2027, 0, 10, 15);
const [beginner] = LEVELS;
const club = LEVELS.find(({ id }) => id === "club")!;
const newcomer: Progress = { ...EMPTY_PROGRESS, rating: startRating(400) };

/** O mesmo caminho de useProgress. */
const update = (progress: Progress, change: (progress: Progress) => Progress, at = START) =>
  keepUp(progress, award(progress, change(progress)), at);
const has = (progress: Progress, id: BadgeId) => progress.badges.earned[id] !== undefined;
const reload = (progress: Progress) => parseProgress(JSON.stringify(progress));
const goalOf = (progress: Progress, id: BadgeId) => BADGES.find((badge) => badge.id === id)!.goal(progress);
const play = (progress: Progress, at: number, outcome: "win" | "loss" = "win", level = beginner) =>
  update(progress, (current) => recordGame(current, level, outcome, at), at);

describe("badges", () => {
  it("quem está começando não tem nenhum, e todos pedem alguma coisa", () => {
    expect(reload(EMPTY_PROGRESS)).toEqual(EMPTY_PROGRESS);
    expect(BADGES.filter((badge) => isEarned(EMPTY_PROGRESS, badge))).toEqual([]);
    expect(new Set(BADGES.map(({ id }) => id)).size).toBe(BADGES.length);
    expect(new Set(BADGES.map(({ name }) => name)).size).toBe(BADGES.length);
    expect(closest(EMPTY_PROGRESS)?.id).toBe("firstWin");
  });

  it("dá para ganhar todos", () => {
    const wins = Array.from({ length: 60 }, (_, i) => ({ at: START + i * DAY, level: "expert" as const, outcome: "win" as const, rating: 900 }));
    const rating = startRating(900);
    const all = update({
      ...EMPTY_PROGRESS,
      rating,
      points: 5000,
      marks: Object.fromEntries(LEVELS.map(({ id }) => [id, 3])),
      games: wins,
      elements: { rating, games: wins },
      coach: { rating, history: [], games: Array.from({ length: 5 }, (_, i) => ({ id: `${i}`, at: START, mistakes: Array.from({ length: 10 }, (_, ply) => ({ ply, kind: FACT_KINDS[0], solved: true })) })) },
      openings: Array.from({ length: 20 }, (_, i) => ({ path: `e4 ${i}`, move: "e5", streak: 1, at: START })),
      tactics: {
        rating,
        attempts: Array.from({ length: 100 }, (_, i) => ({ at: START + i, id: `${i}`, kind: "ghost", call: "ghost", right: true, rating: 900 })),
        famous: FAMOUS.map(({ id }) => ({ id, at: START, rating: 900, best: "alone" })),
      },
      road: { hero: { name: "Ana", look: {} as never, country: "" }, difficulty: "medium", selectedAt: 1, won: [...DUEL_IDS, "simul"], otherRuns: { easy: DUEL_IDS, hard: DUEL_IDS } },
      rivals: { badges: FACT_KINDS, rivalry: Array.from({ length: 10 }, (_, i) => ({ at: START + i, chapter: 1, outcome: "win", focus: FACT_KINDS[0] })) },
      badges: { earned: {}, seen: [], days: [0, ...Array.from({ length: 30 }, (_, i) => 366 + i)], dailies: Array.from({ length: 7 }, (_, day) => ({ day, right: 5 })) },
    }, (current) => current);
    expect(BADGES.filter(({ id }) => !has(all, id)).map(({ id }) => id)).toEqual([]);
    expect(closest(all)).toBeNull();
  });

  it("Best Player chega junto com o primeiro lugar do mundo, e World Traveler com o terceiro lugar da viagem", () => {
    let progress = EMPTY_PROGRESS;
    for (const duel of DUEL_IDS) {
      progress = update(progress, (current) => ({ ...current, road: winDuel(current.road, duel) }));
      expect(has(progress, "bestPlayer"), duel).toBe(topOf("world", progress.road, 6)[0].id === "you");
      expect(has(progress, "worldTraveler"), duel).toBe(DUEL_IDS.indexOf(duel) >= DUEL_IDS.indexOf("presto"));
    }
  });

  it("o badge que vem com um conjunto é ganho no mesmo instante que ele", () => {
    let progress = EMPTY_PROGRESS;
    for (const duel of DUEL_IDS) {
      progress = update(progress, (current) => ({ ...current, road: winDuel(current.road, duel) }));
      const sets = newSets(progress).map(({ id }) => id);
      for (const badge of BADGES.filter(({ set }) => set)) {
        expect(has(progress, badge.id), `${duel} ${badge.id}`).toBe(sets.includes(badge.set!));
      }
    }
    expect(BADGES.filter(({ set }) => set).every(({ set }) => SETS.some(({ id }) => id === set))).toBe(true);
  });

  it("guarda a data, e o badge fica mesmo quando a sequência ou o histórico somem", () => {
    let progress = newcomer;
    for (let i = 0; i < 5; i++) progress = play(progress, START + i);
    expect(progress.badges.earned.onARoll).toBe(START + 4);
    const trimmed = reload({ ...progress, games: [] });
    expect(trimmed.badges.earned.onARoll).toBe(START + 4);
  });

  it("Giant Slayer compara com o rating de antes da partida", () => {
    const first = play(newcomer, START, "loss");
    expect(has(play(first, START + 1, "win", beginner), "giantSlayer")).toBe(false);
    expect(has(play(first, START + 1, "loss", club), "giantSlayer")).toBe(false);
    expect(has(play(first, START + 1, "win", club), "giantSlayer")).toBe(true);
  });

  it("Daily Five conta uma vez por dia", () => {
    const daily = (progress: Progress, date: string, right: number) => update(progress, (current) => recordDaily(current, date, right));
    let progress = daily(daily(EMPTY_PROGRESS, "2027-01-10", 4), "2027-01-10", 3);
    expect(progress.badges.dailies).toEqual([{ day: Date.UTC(2027, 0, 10) / DAY, right: 4 }]);
    expect(has(progress, "highFive")).toBe(false);
    for (let day = 11; day < 17; day++) progress = daily(progress, `2027-01-${day}`, day === 16 ? 5 : 0);
    expect(has(progress, "highFive") && has(progress, "dailyHabit")).toBe(true);
    expect(reload(progress).badges).toEqual(progress.badges);
  });
});

describe("tempo de casa", () => {
  it("um ano se conta do primeiro dia, e só para quem volta a jogar", () => {
    const first = play(newcomer, START);
    expect(goalOf(first, "oneYear").have).toBe(0);
    expect(has(play(first, START + 364 * DAY), "oneYear")).toBe(false);
    expect(play(first, START + 365 * DAY).badges.earned.oneYear).toBe(START + 365 * DAY);
    expect(has(update(first, seeBadges, START + 400 * DAY), "oneYear")).toBe(false);
  });

  it("mexer na página ou escolher o rating não conta como jogar", () => {
    expect(update(EMPTY_PROGRESS, () => newcomer).badges.days).toEqual([]);
    expect(update(play(newcomer, START), seeBadges, START + DAY).badges.days).toEqual([dayOf(START)]);
    expect(update(EMPTY_PROGRESS, (current) => playedOn(current, START)).badges.days).toEqual([dayOf(START)]);
  });

  it("o primeiro dia nunca sai da lista", () => {
    let progress = newcomer;
    for (let i = 0; i < 500; i++) progress = playedOn(progress, START + i * DAY);
    expect(progress.badges.days).toHaveLength(400);
    expect(progress.badges.days[0]).toBe(dayOf(START));
    expect(progress.badges.days.at(-1)).toBe(dayOf(START + 499 * DAY));
  });
});

describe("progresso de antes dos badges", () => {
  const { badges, ...old } = recordPowersGame(play(newcomer, START), beginner, "win", START + 3 * DAY);

  it("recebe o que já merecia, sem data, com os dias que as partidas mostram", () => {
    expect(badges.earned.firstWin).toBe(START);
    const read = parseProgress(JSON.stringify(old));
    expect(read.badges.earned).toEqual({ firstWin: 0, fireproof: 0 });
    expect(read.badges.days).toEqual([dayOf(START), dayOf(START + 3 * DAY)]);
    expect(BADGES.filter((badge) => isNew(read.badges, badge)).map(({ id }) => id)).toEqual(["firstWin", "fireproof"]);
    const seen = seeBadges(read);
    expect(BADGES.filter((badge) => isNew(seen.badges, badge))).toEqual([]);
    expect(seeBadges(seen)).toBe(seen);
  });

  it("juntar dois aparelhos fica com a data mais antiga que existe, em qualquer ordem", () => {
    const a = parseProgress(JSON.stringify(old));
    const b = play(newcomer, START + 5 * DAY);
    const c = play(newcomer, START + 9 * DAY);
    for (const merged of [mergeProgress(mergeProgress(a, b), c), mergeProgress(c, mergeProgress(b, a))]) {
      expect(merged.badges.earned.firstWin).toBe(START + 5 * DAY);
      expect(merged.badges.days).toHaveLength(4);
      // A conta compara os textos: juntar de novo não pode mudar nada.
      expect(JSON.stringify(mergeProgress(merged, reload(merged)))).toBe(JSON.stringify(merged));
    }
  });
});

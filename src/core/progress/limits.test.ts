import { describe, expect, it } from "vitest";
import { FACT_KINDS } from "../coach/facts";
import { DUEL_IDS } from "../chess/duel";
import { FAMOUS } from "../tactics/famous";
import { BADGES } from "../badges/badges";
import { SETS } from "../skins/skins";
import { levelOf } from "./level";
import { mergeProgress } from "./merge";
import { EMPTY_PROGRESS, parseProgress } from "./progress";

const NOW = Date.UTC(2030, 0, 1);
/** O que o banco aceita por pessoa, em supabase/migrations/0001_progress.sql. */
const DATABASE_LIMIT = 500_000;

/** Mais do que cabe em cada lista, para os cortes entrarem em ação. */
const full = {
  version: 1,
  rating: { value: 1234.567891234, deviation: 61.23456789 },
  games: Array.from({ length: 2000 }, (_, at) => ({ at: NOW + at, level: "tournament", outcome: "draw", rating: 1234 })),
  marks: { beginner: 3, learner: 3, casual: 3, club: 3, trapster: 3, tournament: 3, expert: 3 },
  tactics: {
    rating: { value: 1234.567891234, deviation: 61.23456789 },
    attempts: Array.from({ length: 900 }, (_, at) => ({
      at: NOW + at, id: "g12345", kind: "ghost", call: "ghost", right: false, rating: 1234,
    })),
    famous: FAMOUS.map(({ id }) => ({ id, at: NOW, rating: 1234, best: "helped" })),
  },
  form: Array.from({ length: 500 }, (_, at) => ({ id: `abcdefg-${100 + at}`, at: NOW + at, moves: 123, loss: 0.0312345678901 })),
  coach: {
    rating: { value: 1234.567891234, deviation: 61.23456789 },
    history: Array.from({ length: 900 }, (_, at) => ({ at: NOW + at, rating: 1234 })),
    games: Array.from({ length: 500 }, (_, at) => ({
      id: `abcdefg-${100 + at}`,
      at: NOW + at,
      mistakes: Array.from({ length: 50 }, (_, ply) => ({ ply, kind: FACT_KINDS[0], solved: false })),
    })),
  },
  openings: Array.from({ length: 2000 }, (_, at) => ({
    path: `e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 ${at}`,
    move: "Nxe5+",
    streak: 12,
    at: NOW + at,
  })),
  road: { hero: { name: "A".repeat(16), country: "br" }, won: DUEL_IDS },
  pieces: { chosen: "invaders", at: NOW, received: SETS.map(({ id }) => id) },
  badges: {
    earned: Object.fromEntries(BADGES.map(({ id }) => [id, NOW])),
    seen: BADGES.map(({ id }) => id),
    days: Array.from({ length: 2000 }, (_, day) => 20_000 + day),
    dailies: Array.from({ length: 900 }, (_, day) => ({ day: 20_000 + day, right: 5 })),
  },
  arsenal: { won: 2, element: "lightning", at: NOW },
  points: 123_456,
};

describe("limites do progresso", () => {
  it("o progresso mais cheio cabe na conta", () => {
    const parsed = parseProgress(JSON.stringify({ ...full, elements: { rating: full.rating, games: full.games } }));
    expect(parsed.games).toHaveLength(500);
    expect(parsed.elements.games).toHaveLength(500);
    expect(parsed.tactics.attempts).toHaveLength(400);
    expect(parsed.badges.days).toHaveLength(400);
    expect(parsed.badges.dailies).toHaveLength(100);
    expect(parsed.arsenal.element).toBe("lightning");
    expect(parsed.coach.games[0].mistakes).toHaveLength(10);
    // O jsonb ocupa um pouco mais do que o texto, por isso a folga.
    expect(JSON.stringify(parsed).length * 1.5).toBeLessThan(DATABASE_LIMIT);
  });

  it("um arquivo com números absurdos não trava o site", () => {
    const hostile = parseProgress(
      JSON.stringify({
        version: 1,
        points: 1e308,
        rating: { value: 1e300, deviation: 50 },
        games: [
          { at: 1e300, level: "club", outcome: "win", rating: 1200 },
          { at: NOW, level: "club", outcome: "win", rating: 1e300 },
        ],
        form: [{ id: "x".repeat(9999), at: NOW, moves: 30, loss: 0.1 }, { id: "a", at: NOW, moves: 1e300, loss: 0.1 }],
        coach: { rating: { value: -5, deviation: 1 }, history: [{ at: -1, rating: 1200 }], games: [{ id: 5 }] },
        tactics: {
          rating: { value: 1e300, deviation: 50 },
          attempts: [{ at: NOW, id: "x".repeat(9999), kind: "real", call: "real", right: true, rating: 1 }, null],
          famous: [{ id: "nobody", at: NOW, rating: 1200, best: "alone" }, { id: "opera", at: -1, rating: 1, best: "alone" }],
        },
        pieces: { chosen: "x".repeat(9999), at: 1e300, received: ["nope", 5, null] },
        badges: {
          earned: { firstWin: 1e300, oneYear: "x", nope: NOW },
          seen: ["nope", 5, null],
          days: [1e300, -1, "x", 0.5],
          dailies: [null, { day: 1e300, right: 5 }, { day: 1, right: 6 }],
        },
        arsenal: { won: -1e300, element: "x".repeat(9999), at: 1e300 },
        openings: [{ path: "e4 ".repeat(9999), move: "e5", streak: 1, at: NOW }],
      }),
    );
    expect({ ...hostile, points: 0 }).toEqual(EMPTY_PROGRESS);
    expect(levelOf(hostile.points).number).toBeLessThan(2000);
    expect(mergeProgress(EMPTY_PROGRESS, hostile).points).toBe(hostile.points);
  });
});

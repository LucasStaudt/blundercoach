import { recordMarks, trimGames, type Progress } from "./progress";
import { joinGames, trimCoached, type CoachProgress } from "../coach/habits";
import { mergeAnswers } from "../openings/training";
import { mergeRoad } from "../road/road";
import type { LevelId } from "../engine/levels";
import { pointsBetween } from "./level";
import type { Rating } from "./glicko";
import type { Marks } from "./marks";

/** Junta o progresso de dois aparelhos sem perder partidas nem marcas. */
export function mergeProgress(a: Progress, b: Progress): Progress {
  const games = new Map([...a.games, ...b.games].map((game) => [`${game.at} ${game.level}`, game]));
  const all = [...games.values()].sort((x, y) => x.at - y.at);
  const joined = {
    version: 1 as const,
    rating: pickRating(a, b),
    games: trimGames(all),
    marks: a.marks,
    coach: mergeCoach(a.coach, b.coach),
    openings: mergeAnswers(a.openings, b.openings),
    road: mergeRoad(a.road, b.road),
    points: 0,
  };
  const merged = Object.entries(b.marks).reduce<Progress>(
    (progress, [level, marks]) => recordMarks(progress, level as LevelId, marks as Marks),
    joined,
  );
  return { ...merged, points: Math.max(a.points, b.points, pointsBetween(null, merged)) };
}

function mergeCoach(a: CoachProgress, b: CoachProgress): CoachProgress {
  const games = new Map(a.games.map((game) => [game.id, game]));
  for (const game of b.games) {
    const known = games.get(game.id);
    games.set(game.id, known ? joinGames(known, game) : game);
  }
  return { rating: pickRating(a, b), games: trimCoached([...games.values()]) };
}

/** O que os dois modos têm em comum: um rating e quando cada coisa aconteceu. */
type Rated = { rating: Rating | null; games: readonly { at: number }[] };

/** Vale o rating mais certo. Se empatar, vale o de quem jogou por último. */
function pickRating(a: Rated, b: Rated) {
  if (!a.rating || !b.rating) return a.rating ?? b.rating;
  if (a.rating.deviation !== b.rating.deviation) {
    return a.rating.deviation < b.rating.deviation ? a.rating : b.rating;
  }
  return (a.games.at(-1)?.at ?? 0) >= (b.games.at(-1)?.at ?? 0) ? a.rating : b.rating;
}

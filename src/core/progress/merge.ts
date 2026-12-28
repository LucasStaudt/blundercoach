import { mergeBadges, settle } from "../badges/record";
import { mergeArsenal } from "../elements/arsenal";
import { mergeRivals } from "../coach/rivalSync";
import { mergeForm } from "./form";
import { recordMarks, trimGames, type Progress, type RatedMode } from "./progress";
import { joinGames, trimCoached, trimHistory, type CoachProgress } from "../coach/habits";
import { mergeAnswers } from "../openings/training";
import { mergeTactics, tacticsHistory, type TacticsProgress } from "../tactics/record";
import { mergeRoad } from "../road/road";
import { mergePieces } from "../skins/skins";
import type { LevelId } from "../engine/levels";
import { pointsBetween } from "./level";
import type { Rating } from "./glicko";
import type { Marks } from "./marks";

/** Junta o progresso de dois aparelhos sem perder partidas nem marcas. */
export function mergeProgress(a: Progress, b: Progress): Progress {
  const joined = {
    version: 1 as const,
    ...mergeRated(a, b),
    marks: a.marks,
    elements: mergeRated(a.elements, b.elements),
    arsenal: mergeArsenal(a.arsenal, b.arsenal),
    tactics: mergeTactics(a.tactics, b.tactics, pickRating(playedTactics(a), playedTactics(b))),
    form: mergeForm(a.form, b.form),
    coach: mergeCoach(a.coach, b.coach),
    openings: mergeAnswers(a.openings, b.openings),
    road: mergeRoad(a.road, b.road),
    rivals: mergeRivals(a.rivals,b.rivals),
    pieces: mergePieces(a.pieces, b.pieces),
    board: b.board.at > a.board.at ? b.board : a.board,
    badges: mergeBadges(a.badges, b.badges),
    points: 0,
  };
  const merged = Object.entries(b.marks).reduce<Progress>(
    (progress, [level, marks]) => recordMarks(progress, level as LevelId, marks as Marks),
    joined,
  );
  return settle({ ...merged, points: Math.max(a.points, b.points, pointsBetween(null, merged)) });
}

function mergeRated(a: RatedMode, b: RatedMode): RatedMode {
  const games = new Map([...a.games, ...b.games].map((game) => [`${game.at} ${game.level}`, game]));
  return {
    rating: pickRating(a, b),
    games: trimGames([...games.values()].sort((x, y) => x.at - y.at)),
  };
}

const playedTactics = ({ tactics }: { tactics: TacticsProgress }) => ({
  rating: tactics.rating,
  games: tacticsHistory(tactics),
});

function mergeCoach(a: CoachProgress, b: CoachProgress): CoachProgress {
  const games = new Map(a.games.map((game) => [game.id, game]));
  for (const game of b.games) {
    const known = games.get(game.id);
    games.set(game.id, known ? joinGames(known, game) : game);
  }
  const history = new Map([...a.history, ...b.history].map((point) => [point.at, point]));
  return {
    rating: pickRating(a, b),
    history: trimHistory([...history.values()]),
    games: trimCoached([...games.values()]),
  };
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

import type { Outcome } from "@/core/chess/game";
import { LEVELS, type Level, type LevelId } from "../engine/levels";
import { EMPTY_COACH, parseCoach, type CoachProgress } from "../coach/habits";
import { parseAnswers, type OpeningAnswer } from "../openings/training";
import { EMPTY_ROAD, parseRoad, type Road } from "../road/road";
import { startRating, updateRating, type Rating } from "./glicko";
import { pointsBetween } from "./level";
import type { Marks } from "./marks";

/** Uma partida que valeu rating. */
export interface RatedGame {
  /** Quando terminou, em milissegundos. */
  at: number;
  level: LevelId;
  outcome: Outcome;
  /** Rating de quem jogou, depois da partida. */
  rating: number;
}

/** O que guardamos de quem joga: o modo Play, o treinador (`coach` e `openings`) e o Road To GM. */
export interface Progress {
  version: 1;
  /** Fica vazio até a pessoa dizer o quanto joga. */
  rating: Rating | null;
  games: readonly RatedGame[];
  /** O melhor resultado contra cada adversário. */
  marks: Partial<Record<LevelId, Marks>>;
  coach: CoachProgress;
  openings: readonly OpeningAnswer[];
  road: Road;
  /** Os pontos do nível geral. Só crescem. */
  points: number;
}

export const EMPTY_PROGRESS: Progress = {
  version: 1,
  rating: null,
  games: [],
  marks: {},
  coach: EMPTY_COACH,
  openings: [],
  road: EMPTY_ROAD,
  points: 0,
};

/** O rating dos adversários é uma estimativa, então cada partida pesa um pouco menos. */
const LEVEL_DEVIATION = 100;
/** Quantas partidas ficam no histórico. */
const MAX_GAMES = 500;

export function trimGames(games: readonly RatedGame[]) {
  return games.slice(-MAX_GAMES);
}

export const STARTING_POINTS = [
  { value: 400, name: "I'm new to chess" },
  { value: 800, name: "I play now and then" },
  { value: 1200, name: "I play often" },
  { value: 1600, name: "I play at a club or in tournaments" },
] as const;

export function chooseStart(progress: Progress, value: number): Progress {
  return { ...progress, rating: startRating(value) };
}

export function recordGame(progress: Progress, level: Level, outcome: Outcome, at: number): Progress {
  if (!progress.rating) return progress;
  const opponent = { value: level.rating, deviation: LEVEL_DEVIATION };
  const rating = updateRating(progress.rating, opponent, outcome);
  const game: RatedGame = { at, level: level.id, outcome, rating: Math.round(rating.value) };
  const next = { ...progress, rating, games: trimGames([...progress.games, game]) };
  // Vencer já garante uma marca. A revisão da partida pode render mais.
  return outcome === "win" ? recordMarks(next, level.id, 1) : next;
}

/** Soma os pontos do que a pessoa fez entre um progresso e o seguinte. */
export function award(before: Progress, after: Progress): Progress {
  return { ...after, points: before.points + pointsBetween(before, after) };
}

/** Guarda as marcas, sem nunca diminuir as que a pessoa já ganhou. */
export function recordMarks(progress: Progress, level: LevelId, marks: Marks): Progress {
  if ((progress.marks[level] ?? 0) >= marks) return progress;
  return { ...progress, marks: { ...progress.marks, [level]: marks } };
}

/** Lê o que foi salvo. O texto pode ter sido apagado ou mexido, então nada é dado como certo. */
export function parseProgress(text: string | null): Progress {
  try {
    const saved = JSON.parse(text ?? "null");
    if (saved?.version !== 1) return EMPTY_PROGRESS;
    const { value, deviation } = saved.rating ?? {};
    const valid = Number.isFinite(value) && Number.isFinite(deviation) && deviation > 0;
    const ids = LEVELS.map(({ id }) => id);
    const progress = {
      version: 1 as const,
      rating: valid ? { value, deviation } : null,
      games: Array.isArray(saved.games)
        ? saved.games
            .filter(
              (game: RatedGame) =>
                ids.includes(game?.level) &&
                ["win", "loss", "draw"].includes(game.outcome) &&
                Number.isFinite(game.at) &&
                Number.isFinite(game.rating),
            )
            // O banco devolve os campos em outra ordem, e a comparação com a conta precisa da mesma.
            .map(({ at, level, outcome, rating }: RatedGame) => ({ at, level, outcome, rating }))
        : [],
      marks: Object.fromEntries(
        ids.filter((id) => [1, 2, 3].includes(saved.marks?.[id])).map((id) => [id, saved.marks[id]]),
      ),
      coach: parseCoach(saved.coach),
      openings: parseAnswers(saved.openings),
      road: parseRoad(saved.road),
    };
    // Quem jogou antes de haver níveis também ganha os pontos do que já fez.
    const earned = pointsBetween(null, progress);
    return { ...progress, points: Number.isFinite(saved.points) ? Math.max(saved.points, earned) : earned };
  } catch {
    return EMPTY_PROGRESS;
  }
}

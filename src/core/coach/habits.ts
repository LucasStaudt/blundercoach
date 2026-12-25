import type { Color, Game } from "../chess/game";
import { startRating, updateRating, type Rating } from "../progress/glicko";
import type { Mistake } from "./analysis";
import { FACT_KINDS, type FactKind } from "./facts";

/** Um erro que o treinador achou, sem a posição: só o que serve para contar. */
export interface MistakeRecord {
  ply: number;
  kind: FactKind;
  /** Se a pessoa acertou na primeira tentativa. Null enquanto não tentou. */
  solved: boolean | null;
}

export interface CoachedGame {
  id: string;
  /** Quando foi analisada pela última vez, em milissegundos. */
  at: number;
  mistakes: readonly MistakeRecord[];
}

/** O que o treinador lembra de quem joga. */
export interface CoachProgress {
  /** Fica vazio até a primeira tentativa que vale rating. */
  rating: Rating | null;
  games: readonly CoachedGame[];
}

export interface Habit {
  kind: FactKind;
  /** Em quantas das partidas olhadas esse erro apareceu. */
  games: number;
}

export const EMPTY_COACH: CoachProgress = { rating: null, games: [] };

const MAX_GAMES = 100;
/** Os hábitos olham só as partidas mais novas, para mostrar quem melhorou. */
const WINDOW = 20;
/** Com menos partidas do que isso, repetir ainda pode ser acaso. */
export const GAMES_FOR_HABITS = 3;
/** A dificuldade das posições é uma estimativa, então cada tentativa pesa menos que uma partida. */
const EXERCISE_DEVIATION = 350;

/** A mesma partida, vista do mesmo lado, tem sempre a mesma identidade. */
export function gameId(game: Game, player: Color) {
  let hash = 0x811c9dc5;
  for (const char of `${player} ${game.moves.map(({ notation }) => notation).join(" ")}`) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193);
  }
  return `${(hash >>> 0).toString(36)}-${game.moves.length}`;
}

export function trimCoached(games: readonly CoachedGame[]) {
  return [...games].sort((a, b) => a.at - b.at).slice(-MAX_GAMES);
}

/** Fica com a análise mais nova e não esquece o que a pessoa já respondeu. */
export function joinGames(a: CoachedGame, b: CoachedGame): CoachedGame {
  const [older, newer] = a.at > b.at ? [b, a] : [a, b];
  return {
    ...newer,
    mistakes: newer.mistakes.map((mistake) => ({
      ...mistake,
      solved: mistake.solved ?? older.mistakes.find(({ ply }) => ply === mistake.ply)?.solved ?? null,
    })),
  };
}

export function recordReading(
  coach: CoachProgress,
  id: string,
  mistakes: readonly Mistake[],
  at: number,
): CoachProgress {
  const fresh: CoachedGame = {
    id,
    at,
    mistakes: mistakes.map(({ ply, fact }) => ({ ply, kind: fact.kind, solved: null })),
  };
  const known = coach.games.find((game) => game.id === id);
  const others = coach.games.filter((game) => game.id !== id);
  return { ...coach, games: trimCoached([...others, known ? joinGames(known, fresh) : fresh]) };
}

/** Só a primeira resposta a cada posição mexe no rating, e com ajuda ele não muda. `start` é o rating de quem está começando. */
export function recordAnswer(
  coach: CoachProgress,
  id: string,
  mistake: Mistake,
  solved: boolean,
  start: number | null,
  helped = false,
): CoachProgress {
  const record = coach.games.find((game) => game.id === id)?.mistakes.find(({ ply }) => ply === mistake.ply);
  if (!record || record.solved !== null) return coach;
  const rating = coach.rating ?? (start === null ? null : startRating(start));
  const exercise = { value: mistake.difficulty, deviation: EXERCISE_DEVIATION };
  return {
    rating: helped ? coach.rating : rating && updateRating(rating, exercise, solved ? "win" : "loss"),
    games: coach.games.map((game) =>
      game.id === id
        ? { ...game, mistakes: game.mistakes.map((one) => (one === record ? { ...one, solved } : one)) }
        : game,
    ),
  };
}

/** Quantas partidas entram na conta dos hábitos. */
export function gamesInView(coach: CoachProgress) {
  return Math.min(coach.games.length, WINDOW);
}

/** Os erros que se repetem, do mais frequente para o menos. */
export function findHabits(coach: CoachProgress): Habit[] {
  if (coach.games.length < GAMES_FOR_HABITS) return [];
  return rankKinds(coach.games.slice(-WINDOW).map(({ mistakes }) => mistakes.map(({ kind }) => kind))).filter(
    ({ games }) => games >= 2,
  );
}

/** Conta em quantas partidas cada tipo aparece. O tipo mais vago fica por último, porque ensina menos. */
export function rankKinds(games: readonly (readonly FactKind[])[]): Habit[] {
  return FACT_KINDS.map((kind) => ({ kind, games: games.filter((kinds) => kinds.includes(kind)).length }))
    .filter((habit) => habit.games > 0)
    .sort((a, b) => Number(a.kind === "worse-position") - Number(b.kind === "worse-position") || b.games - a.games);
}

/** Lê o que foi salvo, sem dar nada como certo. */
export function parseCoach(saved: unknown): CoachProgress {
  const { rating, games } = (saved ?? {}) as Partial<CoachProgress>;
  const valid = Number.isFinite(rating?.value) && Number.isFinite(rating?.deviation) && rating!.deviation > 0;
  return {
    rating: valid ? { value: rating!.value, deviation: rating!.deviation } : null,
    games: trimCoached(
      (Array.isArray(games) ? (games as CoachedGame[]) : [])
        .filter((game) => typeof game?.id === "string" && Number.isFinite(game.at) && Array.isArray(game.mistakes))
        .map(({ id, at, mistakes }) => ({
          id,
          at,
          mistakes: mistakes
            .filter((mistake) => Number.isInteger(mistake?.ply) && FACT_KINDS.includes(mistake.kind))
            .map(({ ply, kind, solved }) => ({ ply, kind, solved: typeof solved === "boolean" ? solved : null })),
        })),
    ),
  };
}

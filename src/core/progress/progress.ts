import { DEFAULT_BOARD, parseBoard, type BoardChoice } from "../skins/boards";
import { EMPTY_RIVALS, parseRivals, type RivalProgress } from "../coach/rivalSync";
import type { Outcome } from "@/core/chess/game";
import { PLAY_BOTS } from "../engine/playBots";
import { type Level, type LevelId } from "../engine/levels";
import { EMPTY_COACH, parseCoach, type CoachProgress } from "../coach/habits";
import { parseAnswers, type OpeningAnswer } from "../openings/training";
import { EMPTY_TACTICS, parseTactics, type TacticsProgress } from "../tactics/record";
import { EMPTY_ARSENAL, parseArsenal, type Arsenal } from "../elements/arsenal";
import { EMPTY_ROAD, parseRoad, type Road } from "../road/road";
import { parseRating, startRating, updateRating, type Rating } from "./glicko";
import { parseForm, type FormGame } from "./form";
import { pointsBetween } from "./level";
import { EMPTY_PIECES, parsePieces, type PieceSets } from "../skins/skins";
import { isRating, isTime, MAX_POINTS } from "./limits";
import { EMPTY_BADGES, parseBadges, settle, type BadgeRecord } from "../badges/record";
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

/** O rating de um modo jogado contra o computador e as partidas que o formaram. */
export interface RatedMode {
  /** Fica vazio até a pessoa dizer o quanto joga. */
  rating: Rating | null;
  games: readonly RatedGame[];
}

/** O que guardamos de quem joga. O modo Play é o rating principal, e cada outro modo tem o seu. */
export interface Progress extends RatedMode {
  version: 1;
  /** O melhor resultado contra cada adversário. */
  marks: Partial<Record<LevelId, Marks>>;
  /** O modo Powers. O nome mudou com as regras: `powers` guardava o rating dos poderes antigos, que era outro jogo. */
  elements: RatedMode;
  /** Os elementos que a pessoa ganhou no modo Powers e o que ela usa. */
  arsenal: Arsenal;
  tactics: TacticsProgress;
  /** Como a pessoa jogou em cada partida revisada, para estimar o rating dela. */
  form: readonly FormGame[];
  coach: CoachProgress;
  openings: readonly OpeningAnswer[];
  road: Road;
  rivals: RivalProgress;
  /** Os conjuntos de peças: o que está em uso e os que a pessoa já recebeu. */
  pieces: PieceSets;
  board: BoardChoice;
  /** Os badges ganhos e os dias em que a pessoa jogou. */
  badges: BadgeRecord;
  /** Os pontos do nível geral. Só crescem. */
  points: number;
}

export const EMPTY_PROGRESS: Progress = {
  version: 1,
  rating: null,
  games: [],
  marks: {},
  elements: { rating: null, games: [] },
  arsenal: EMPTY_ARSENAL,
  tactics: EMPTY_TACTICS,
  form: [],
  coach: EMPTY_COACH,
  openings: [],
  road: EMPTY_ROAD,
  rivals: EMPTY_RIVALS,
  pieces: EMPTY_PIECES,
  board: DEFAULT_BOARD,
  badges: EMPTY_BADGES,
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

/** O que uma partida contra este adversário faz com o rating de um modo. */
function rate({ rating, games }: RatedMode, level: Level, outcome: Outcome, at: number): RatedMode {
  if (!rating) return { rating, games };
  const opponent = { value: level.rating, deviation: LEVEL_DEVIATION };
  const after = updateRating(rating, opponent, outcome);
  const game: RatedGame = { at, level: level.id, outcome, rating: Math.round(after.value) };
  return { rating: after, games: trimGames([...games, game]) };
}

/** Uma partida do modo Powers. O rating dele começa no do Play e segue sozinho. */
export function recordPowersGame(progress: Progress, level: Level, outcome: Outcome, at: number): Progress {
  const start = progress.elements.rating ?? (progress.rating && startRating(progress.rating.value));
  return { ...progress, elements: rate({ ...progress.elements, rating: start }, level, outcome, at) };
}

export function recordGame(progress: Progress, level: Level, outcome: Outcome, at: number): Progress {
  if (!progress.rating) return progress;
  const next = { ...progress, ...rate(progress, level, outcome, at) };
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
    const ids = PLAY_BOTS.map(({ id }) => id);
    const elements = parseRated(saved.elements);
    const progress = {
      version: 1 as const,
      ...parseRated(saved),
      marks: Object.fromEntries(
        ids.filter((id) => [1, 2, 3].includes(saved.marks?.[id])).map((id) => [id, saved.marks[id]]),
      ),
      elements,
      arsenal: parseArsenal(saved.arsenal, elements),
      tactics: parseTactics(saved.tactics),
      form: parseForm(saved.form),
      coach: parseCoach(saved.coach),
      openings: parseAnswers(saved.openings),
      road: parseRoad(saved.road),
      rivals: parseRivals(saved.rivals),
      pieces: parsePieces(saved.pieces),
      board: parseBoard(saved.board),
    };
    // Quem jogou antes de haver níveis também ganha os pontos do que já fez.
    const earned = pointsBetween(null, progress);
    const points = Number.isFinite(saved.points) ? Math.max(saved.points, earned) : earned;
    const badges = parseBadges(saved.badges, { ...progress, points });
    return settle({ ...progress, badges, points: Math.min(points, MAX_POINTS) });
  } catch {
    return EMPTY_PROGRESS;
  }
}

function parseRated(saved: Partial<RatedMode> | undefined): RatedMode {
  const games: readonly RatedGame[] = Array.isArray(saved?.games) ? saved.games : [];
  return {
    rating: parseRating(saved?.rating),
    games: trimGames(
      games
        .filter(
          (game) =>
            PLAY_BOTS.some(({ id }) => id === game?.level) &&
            ["win", "loss", "draw"].includes(game.outcome) &&
            isTime(game.at) &&
            isRating(game.rating),
        )
        // O banco devolve os campos em outra ordem, e a comparação com a conta precisa da mesma.
        .map(({ at, level, outcome, rating }) => ({ at, level, outcome, rating })),
    ),
  };
}

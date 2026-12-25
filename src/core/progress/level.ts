import type { Progress } from "./progress";

/** Quanto vale cada coisa no nível geral. São valores nossos, fáceis de mudar. */
export const POINTS = {
  /** Terminar uma partida que vale rating. */
  game: 5,
  /** O que se soma por vencer ou empatar essa partida. */
  win: 10,
  draw: 5,
  /** Cada peão ganho contra um adversário do Play. */
  mark: 10,
  /** Acertar de primeira uma posição do treinador. */
  exercise: 5,
  /** Acertar de primeira uma posição do treino de aberturas. */
  opening: 2,
  /** Vencer um duelo do Road To GM pela primeira vez. */
  duel: 30,
} as const;

const RANKS = [
  { from: 1, piece: "p", name: "Pawn" },
  { from: 5, piece: "n", name: "Knight" },
  { from: 10, piece: "b", name: "Bishop" },
  { from: 15, piece: "r", name: "Rook" },
  { from: 25, piece: "q", name: "Queen" },
  { from: 40, piece: "k", name: "King" },
] as const;
/** Cada nível pede este tanto de pontos a mais que o anterior. */
const STEP = 20;

export interface Level {
  number: number;
  rank: (typeof RANKS)[number];
  /** Quantos pontos já foram feitos dentro deste nível, e quantos ele pede. */
  done: number;
  size: number;
}

/** O nível geral. Como os pontos só crescem, ele nunca cai. */
export function levelOf(points: number): Level {
  let number = 1;
  let done = points;
  while (done >= number * STEP) {
    done -= number * STEP;
    number++;
  }
  return { number, rank: RANKS.findLast(({ from }) => number >= from)!, done, size: number * STEP };
}

type Scored = Omit<Progress, "points">;

/**
 * Os pontos do que é novo entre um momento e outro. Compara item por item porque o histórico é
 * cortado quando fica grande, e contar tudo de novo faria os pontos pararem. Sem `before`, conta tudo.
 */
export function pointsBetween(before: Scored | null, after: Scored): number {
  const lastGame = before?.games.at(-1)?.at ?? -Infinity;
  const games = after.games
    .filter(({ at }) => at > lastGame)
    .map(({ outcome }) => POINTS.game + (outcome === "win" ? POINTS.win : outcome === "draw" ? POINTS.draw : 0));

  const marks = (progress: Scored | null) => sum(Object.values(progress?.marks ?? {}));
  const solved = new Set(before ? solvedIn(before) : []);
  const exercises = solvedIn(after).filter((id) => !solved.has(id)).length;
  const streaks = new Map(before?.openings.map(({ path, streak }) => [path, streak]));
  const openings = after.openings.filter(({ path, streak }) => streak > (streaks.get(path) ?? 0)).length;
  const duels = after.road.won.length - (before?.road.won.length ?? 0);

  return (
    sum(games) +
    Math.max(0, marks(after) - marks(before)) * POINTS.mark +
    exercises * POINTS.exercise +
    openings * POINTS.opening +
    Math.max(0, duels) * POINTS.duel
  );
}

function solvedIn({ coach }: Scored) {
  return coach.games.flatMap(({ id, mistakes }) => mistakes.filter(({ solved }) => solved).map(({ ply }) => `${id} ${ply}`));
}

function sum(values: readonly number[]) {
  return values.reduce((total, value) => total + value, 0);
}

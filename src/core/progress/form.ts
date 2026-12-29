import { isCount, isId, isTime } from "./limits";
import { winChance } from "./marks";

/** O que uma partida revisada diz de quem jogou. */
export interface FormGame {
  /** A mesma identidade que o treinador usa, para uma partida não contar duas vezes. */
  id: string;
  at: number;
  /** Quantos lances a pessoa fez. */
  moves: number;
  /** Chance de vencer que cada lance jogou fora, em média, de 0 a 1. */
  loss: number;
}

export interface Estimate {
  rating: number;
  /** A faixa em que o rating deve estar. */
  low: number;
  high: number;
}

/** Partidas mais curtas do que isso são quase só abertura. */
export const MIN_MOVES = 10;
/** Nenhuma partida de verdade chega a tantos lances. */
const MAX_MOVES = 1000;
const MAX_FORM = 100;
/** Só as partidas mais novas contam, para a estimativa acompanhar quem melhora. */
const WINDOW = 20;
export const GAMES_FOR_ESTIMATE = 5;

/** Mede os lances de quem se avalia. `scores[i]` é a nota depois de `i` lances, do lado dessa pessoa. */
export function measureForm(scores: readonly number[], movesFirst: boolean) {
  let moves = 0;
  let lost = 0;
  for (let ply = movesFirst ? 0 : 1; ply + 1 < scores.length; ply += 2) {
    lost += Math.max(0, winChance(scores[ply]) - winChance(scores[ply + 1]));
    moves++;
  }
  return { moves, loss: moves > 0 ? lost / moves : 0 };
}

export function recordForm(form: readonly FormGame[], game: FormGame): readonly FormGame[] {
  if (game.moves < MIN_MOVES || form.some(({ id }) => id === game.id)) return form;
  return trimForm([...form, game]);
}

function trimForm(form: readonly FormGame[]) {
  return [...form].sort((a, b) => a.at - b.at).slice(-MAX_FORM);
}

/*
 * A curva vem de partidas de gente no Lichess (dados CC0) com o rating de cada um, revisadas pelo mesmo
 * Stockfish e na mesma profundidade que o site usa. Os ratings foram levados para a escala do
 * Chess.com, que é mais baixa. É uma estimativa: partidas contra o computador podem sair diferentes.
 */
const CURVE = { base: -2140, slope: -1045 };
const LOWEST = 100;
const HIGHEST = 2400;
/** Quanto uma partida só costuma errar o rating da pessoa. */
export const SINGLE_GAME_SPREAD = 620;
/** Por mais partidas que haja, a conta não acerta mais do que isso. */
const FLOOR = 160;

/** O rating que o computador acha que a pessoa tem, só pela qualidade dos lances. */
export function gamePerformance({moves, loss}: Pick<FormGame, "moves" | "loss">) {
  return moves < MIN_MOVES ? null : round(ratingFromLoss(loss));
}

function ratingFromLoss(loss: number) {
  return clamp(CURVE.base + CURVE.slope * Math.log(Math.max(loss, 0.001)));
}

export function estimateRating(form: readonly FormGame[]): Estimate | null {
  if (form.length < GAMES_FOR_ESTIMATE) return null;
  const recent = form.slice(-WINDOW);
  const moves = recent.reduce((sum, game) => sum + game.moves, 0);
  const loss = recent.reduce((sum, game) => sum + game.loss * game.moves, 0) / moves;
  const rating = ratingFromLoss(loss);
  const margin = Math.max(SINGLE_GAME_SPREAD / Math.sqrt(recent.length), FLOOR);
  return { rating: round(rating), low: round(clamp(rating - margin)), high: round(clamp(rating + margin)) };
}

/** A estimativa depois de cada partida, desde a primeira em que já dava para estimar. */
export function estimateHistory(form: readonly FormGame[]) {
  return form.slice(GAMES_FOR_ESTIMATE - 1).map(({ at }, index) => ({
    at,
    rating: estimateRating(form.slice(0, index + GAMES_FOR_ESTIMATE))!.rating,
  }));
}

export function mergeForm(a: readonly FormGame[], b: readonly FormGame[]) {
  return trimForm([...new Map([...b, ...a].map((game) => [game.id, game])).values()]);
}

/** Lê o que foi salvo, sem dar nada como certo. */
export function parseForm(saved: unknown): readonly FormGame[] {
  if (!Array.isArray(saved)) return [];
  return trimForm(
    (saved as FormGame[])
      .filter(
        (game) =>
          isId(game?.id) &&
          isTime(game.at) &&
          isCount(game.moves, MAX_MOVES) &&
          game.moves >= MIN_MOVES &&
          game.loss >= 0 &&
          game.loss <= 1,
      )
      .map(({ id, at, moves, loss }) => ({ id, at, moves, loss })),
  );
}

function clamp(rating: number) {
  return Math.min(Math.max(rating, LOWEST), HIGHEST);
}

/** De dez em dez: mais do que isso seria fingir precisão. */
function round(rating: number) {
  return Math.round(rating / 10) * 10;
}

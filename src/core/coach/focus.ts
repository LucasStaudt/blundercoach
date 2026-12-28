import { GAMES_FOR_HABITS, type CoachProgress } from "./habits";
import { FACT_KINDS, type FactKind } from "./facts";
import type { Trial } from "./notebook";

/** Um tipo de erro que esta pessoa comete, e o quanto o treinador já sabe dele. */
export interface WeakSpot {
  kind: FactKind;
  /** Em quantas das últimas `of` partidas apareceu. */
  games: number;
  of: number;
  /** Quantas vezes o treinador testou e quantas a pessoa passou, nas mais recentes. */
  tried: number;
  passed: number;
  /** Falso enquanto ainda pode ser acaso. */
  sure: boolean;
}

const WINDOW = 20;
/** Uma partida vale um pouco menos a cada outra que vem depois, para o treinador acompanhar quem melhora. */
const FADE = 0.92;
const RECENT_TRIALS = 8;
/** Quanto um teste puxa, contra a frequência nas partidas, que vai de 0 a 1. */
const TRIAL_WEIGHT = 0.05;

/** O treinador não tem como preparar uma posição vaga, então este tipo fica fora. */
export const TESTABLE: readonly FactKind[] = FACT_KINDS.filter((kind) => kind !== "worse-position");

/** Os pontos fracos, do que mais pede treino para o que menos pede. */
export function weakSpots(coach: CoachProgress, trials: readonly Trial[]): WeakSpot[] {
  const games = coach.games.slice(-WINDOW);
  const weights = games.map((_, index) => FADE ** (games.length - 1 - index));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return TESTABLE.map((kind) => {
    const has = games.map(({ mistakes }) => mistakes.some((mistake) => mistake.kind === kind));
    const found = has.filter(Boolean).length;
    const tests = trials.filter((trial) => trial.kind === kind).slice(-RECENT_TRIALS);
    const passed = tests.filter((trial) => trial.passed).length;
    const often = weights.reduce((sum, weight, index) => sum + (has[index] ? weight : 0), 0) / (total || 1);
    const spot: WeakSpot = {
      kind,
      games: found,
      of: games.length,
      tried: tests.length,
      passed,
      sure: games.length >= GAMES_FOR_HABITS && found >= 2,
    };
    return { spot, need: found === 0 ? 0 : often + TRIAL_WEIGHT * (tests.length - 2 * passed) };
  })
    .filter(({ need }) => need > 0)
    .sort((a, b) => Number(b.spot.sure) - Number(a.spot.sure) || b.need - a.need)
    .map(({ spot }) => spot);
}

import type { Outcome } from "@/core/chess/game";
import { isRating } from "./limits";

/** Rating de quem joga, pelo sistema Glicko, de Mark Glickman, que é de domínio público. */
export interface Rating {
  value: number;
  /** Quanto o número ainda pode estar errado. Começa alto, e por isso as primeiras partidas mexem mais. */
  deviation: number;
}

const START_DEVIATION = 200;
/** Nunca fica mais certo do que isso, para o rating continuar acompanhando quem melhora. */
const MIN_DEVIATION = 60;
const MAX_DEVIATION = 1000;
const MIN_VALUE = 100;
/** Acima disso o rating ainda é provisório. */
const SETTLED_DEVIATION = 120;
const Q = Math.LN10 / 400;
const SCORES: Record<Outcome, number> = { win: 1, draw: 0.5, loss: 0 };

export function startRating(value: number): Rating {
  return { value, deviation: START_DEVIATION };
}

/** Lê um rating salvo, ou devolve null se ele não fizer sentido. */
export function parseRating(saved: Partial<Rating> | null | undefined): Rating | null {
  const { value, deviation } = saved ?? {};
  if (!isRating(value) || !Number.isFinite(deviation) || deviation! <= 0 || deviation! > MAX_DEVIATION) return null;
  return { value, deviation: deviation! };
}

export function isProvisional(rating: Rating) {
  return rating.deviation > SETTLED_DEVIATION;
}

export function updateRating(player: Rating, opponent: Rating, outcome: Outcome): Rating {
  const weight = 1 / Math.sqrt(1 + (3 * (Q * opponent.deviation) ** 2) / Math.PI ** 2);
  const expected = 1 / (1 + 10 ** ((-weight * (player.value - opponent.value)) / 400));
  const information = Q ** 2 * weight ** 2 * expected * (1 - expected);
  const precision = 1 / player.deviation ** 2 + information;
  const value = player.value + (Q / precision) * weight * (SCORES[outcome] - expected);
  return {
    value: Math.max(value, MIN_VALUE),
    deviation: Math.max(Math.sqrt(1 / precision), MIN_DEVIATION),
  };
}

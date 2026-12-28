// O que um progresso salvo pode ter. O arquivo de restauração pode vir de outra pessoa ou estar
// estragado, e um número absurdo travaria o site toda vez que ele abrisse.

const YEAR_2100 = 4_102_444_800_000;
const HIGHEST_RATING = 4000;
const LONGEST_ID = 40;

export const MAX_POINTS = 10_000_000;

export function isTime(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) < YEAR_2100;
}

export function isRating(value: unknown): value is number {
  return Number.isFinite(value) && (value as number) >= 0 && (value as number) <= HIGHEST_RATING;
}

/** Um número inteiro de 0 até `most`. */
export function isCount(value: unknown, most: number): value is number {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) <= most;
}

export function isId(value: unknown): value is string {
  return typeof value === "string" && value.length <= LONGEST_ID;
}

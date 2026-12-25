/** As idades que já têm modelo. Entram mais conforme a história avança. */
export const AGES = ["kid", "teen"] as const;
export type Age = (typeof AGES)[number];

export function ageIn(chapter: number): Age {
  return AGES[Math.min(chapter, AGES.length) - 1];
}

import type { PersonId } from "@/core/road/people";

/** A idade em cada capítulo. Quem é adulto continua adulto. */
const AGES = ["kid", "teen", "teen", "adult"] as const;
export type Age = (typeof AGES)[number];

export function ageIn(chapter: number): Age {
  return AGES[Math.min(chapter, AGES.length) - 1];
}

/** Kit e a pessoa crescem juntos. Os outros montados com partes já começam adolescentes. */
export function ageOf(id: PersonId, chapter: number): Age {
  if (id === "kid") return "kid";
  if (id === "champion" || id === "theory") return "adult";
  return id === "kit" ? ageIn(chapter - 1) : ageIn(Math.max(2, chapter));
}

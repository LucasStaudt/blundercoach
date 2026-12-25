import { personNamed } from "@/core/road/people";
import type { Hero } from "@/core/road/road";
import { standingsAfter, type EntrantId, type Standing } from "@/core/road/tournament";

/** Uma linha da tabela do torneio, pronta para mostrar. */
export interface Row extends Standing {
  place: number;
  name: string;
  you: boolean;
}

export function nameOf(id: EntrantId, hero: Hero) {
  return id === "you" ? hero.name : personNamed(id).name;
}

export function rowsAfter(rounds: number, hero: Hero): Row[] {
  return standingsAfter(rounds).map((standing, index) => ({
    ...standing,
    place: index + 1,
    name: nameOf(standing.id, hero),
    you: standing.id === "you",
  }));
}

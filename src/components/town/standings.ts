import { personIn } from "@/core/road/people";
import { standingOf } from "@/core/road/rankings";
import { chapterOfDuel, ratingOf, type Hero, type Road } from "@/core/road/road";
import { titleAt, type Title } from "@/core/road/titles";
import { standingsAfter, type EntrantId, type Standing, type Tournament } from "@/core/road/tournament";

/** Uma linha da tabela do torneio, pronta para mostrar. */
export interface Row extends Standing {
  place: number;
  name: string;
  rating: number;
  letters?: Title["letters"];
  you: boolean;
}

export function nameOf(id: EntrantId, hero: Hero) {
  return id === "you" ? hero.name : personIn(id, 1).name;
}

/** Só os inscritos do mundial têm país próprio. Os outros são da cidade da pessoa. */
export function countryOf(id: EntrantId, hero: Hero) {
  return (id !== "you" && personIn(id, 1).country) || hero.country;
}

export function rowsAfter(tournament: Tournament, rounds: number, road: Road, hero: Hero): Row[] {
  const chapter = chapterOfDuel(tournament.duels[0]);
  const yours = { rating: ratingOf(road), letters: titleAt(ratingOf(road)).letters };
  return standingsAfter(tournament, rounds).map((standing, index) => ({
    ...standing,
    place: index + 1,
    name: nameOf(standing.id, hero),
    ...(standing.id === "you" ? yours : standingOf(standing.id, chapter)!),
    you: standing.id === "you",
  }));
}

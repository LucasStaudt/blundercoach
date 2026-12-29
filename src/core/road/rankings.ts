import type { DuelId } from "../chess/duel";
import { personIn, type PersonId } from "./people";
import { RANKED, ratingIn, type Home } from "./rankedPeople";
import { peakOf, ratingOf, type Road } from "./road";
import { strangersOf } from "./strangers";
import { titleAt, type Title } from "./titles";
import brazil from "./brazil-ranking.json";
import world from "./world-ranking.json";
import countries from "./federations.json";

/** Uma lista de melhores. Cada uma contém as anteriores. */
export type Scope = Home;
/** Quantos aparecem em cada lista. */
export const LIST_SIZE = 100;
export type RatedPlayer = { name: string; rating: number; id?: string; fed?: string };
export type Ratings = { country: readonly RatedPlayer[]; world: readonly RatedPlayer[] };

const leaders: Record<string, RatedPlayer[]> = countries;
export function bundledRatings(country = ""): Ratings {
  return { country: country === "BR" ? brazil : leaders[country] ?? [], world };
}

// Only insert the hero at a position supported by the available rows.
// Real players keep their source order and win ties against a simulated rating.
export function projectedPlace(rows: readonly RatedPlayer[], rating: number) {
  const index = rows.findIndex(player => player.rating < rating);
  return index < 0 || index >= LIST_SIZE ? null : index + 1;
}

export function projectRanking(original: readonly RatedPlayer[], road?: Road) {
  const rows = original.slice(0, LIST_SIZE);
  const place = road ? projectedPlace(rows, ratingOf(road)) : null;
  if (road && place) {
    rows.splice(place - 1, 0, { name: road.hero?.name ?? "", rating: ratingOf(road) });
    if (rows.length > LIST_SIZE) rows.pop();
  }
  return { rows, place };
}
const SCOPES: readonly Scope[] = ["city", "region", "country", "world", "galaxy"];
/** A galáxia só tem lista depois que ela aparece. */
const GALAXY_CHAPTER = 6;
/** Até que lugar vale mais a pena citar a lista maior. */
const PROUD_PLACE = 10;

export interface Entry {
  /** "you", alguém da história ou, para os outros, o próprio nome. */
  id: string;
  /** Vazio para a pessoa: quem mostra usa o nome do personagem. */
  name: string;
  rating: number;
  letters?: Title["letters"];
  /** Só de quem é de fora do país da pessoa. */
  country?: string;
  /** Alguém que a pessoa conhece, ou vai conhecer. */
  known: boolean;
}

export interface Place {
  scope: Scope;
  /** A partir de 1. */
  place: number;
}

export function scopesIn(chapter: number): readonly Scope[] {
  return chapter < GALAXY_CHAPTER ? SCOPES.slice(0, -1) : SCOPES;
}

/** Todo mundo de um lugar, do melhor ao pior. No empate, a pessoa passa na frente. */
function everyoneIn(scope: Scope, road: Road, chapter: number): Entry[] {
  const homes = SCOPES.slice(0, SCOPES.indexOf(scope) + 1);
  const you: Entry = { id: "you", name: "", rating: ratingOf(road), letters: titleAt(peakOf(road)).letters, known: true };
  const known = (Object.keys(RANKED) as PersonId[]).filter((id) => homes.includes(RANKED[id]!.home)).map((id): Entry => {
    const { name, country } = personIn(id, chapter);
    return { id, name, country, ...standingOf(id, chapter)!, known: true };
  });
  const strangers = homes.flatMap((home) => strangersOf(home).map((stranger): Entry => ({
    ...stranger,
    id: stranger.name,
    letters: lettersAt(home, stranger.rating),
    known: false,
  })));
  return [you, ...known, ...strangers].sort((a, b) => b.rating - a.rating);
}

/** O Top 100 de um lugar. A pessoa só aparece se estiver nele. */
export function topOf(scope: Scope, road: Road, chapter: number, ratings = bundledRatings(road.hero?.country)): Entry[] {
  if (scope === "world" || scope === "country") {
    const { rows, place } = projectRanking(ratings[scope], road);
    return rows.map(({ name, rating, id }, i) => i + 1 === place
      ? { id: "you", name: "", rating, known: true }
      : { id: "fide:" + (id ?? (place && i >= place ? i - 1 : i)), name, rating, known: false });
  }
  return everyoneIn(scope, road, chapter).slice(0, LIST_SIZE);
}

/** O lugar de alguém em cada lista em que entra, da cidade para fora. */
function placesOf(id: string, road: Road, chapter: number, ratings = bundledRatings(road.hero?.country)): Place[] {
  return scopesIn(chapter).flatMap((scope) => {
    const place = scope === "country" || scope === "world"
      ? id === "you" && projectedPlace(ratings[scope], ratingOf(road))
      : topOf(scope, road, chapter, ratings).findIndex((entry) => entry.id === id) + 1;
    return place ? [{ scope, place }] : [];
  });
}

/** A lista que a pessoa está subindo agora: a maior em que ela já entrou. */
export function yourPlace(road: Road, chapter: number, ratings?: Ratings): Place | null {
  return placesOf("you", road, chapter, ratings).at(-1) ?? null;
}

/** O lugar de que alguém mais se orgulha: o primeiro da região vale mais que o octogésimo do país. */
export function placeOf(id: PersonId, road: Road, chapter: number): Place | null {
  const places = placesOf(id, road, chapter);
  return places.findLast(({ place }) => place <= PROUD_PLACE) ?? places[0] ?? null;
}

/** O rating e as letras de alguém da história. As lendas e quem não joga não têm. */
export function standingOf(id: PersonId, chapter: number): { rating: number; letters?: Title["letters"] } | null {
  const person = RANKED[id];
  if (!person) return null;
  const rating = ratingIn(person, chapter);
  return { rating, letters: person.letters ?? lettersAt(person.home, rating) };
}

/** Os títulos são da Terra. */
function lettersAt(home: Home, rating: number) {
  return home === "galaxy" ? undefined : titleAt(rating).letters;
}

export interface Climb {
  from: number;
  to: number;
  /** O título novo, se esta vitória deu um. */
  title: Title | null;
  /** Como o lugar mudou em cada lista. Sem `before`, a pessoa acabou de entrar nela. */
  moves: { scope: Scope; before?: number; after: number }[];
}
/** Quantas listas cabem no resultado. As maiores contam mais. */
const SHOWN_MOVES = 2;

/** O que uma vitória mudou. Quem já tinha rating maior não muda nada. */
export function climbOf(duel: DuelId, before: Road, after: Road, chapter: number, ratings?: Ratings): Climb | null {
  const [from, to] = [ratingOf(before), ratingOf(after)];
  if (before.won.includes(duel) || from === to) return null;
  const places = placesOf("you", before, chapter, ratings);
  const moves = placesOf("you", after, chapter, ratings)
    .map(({ scope, place }) => ({ scope, before: places.find((old) => old.scope === scope)?.place, after: place }))
    .filter((move) => move.before !== move.after);
  const title = titleAt(peakOf(after));
  return { from, to, title: title === titleAt(peakOf(before)) ? null : title, moves: moves.slice(-SHOWN_MOVES) };
}

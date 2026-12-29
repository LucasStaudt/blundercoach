import type { Cell, PlaceId } from "./map";
import { CHAIR, chairIsKept } from "./chapters/chair";
import { BOARDS, PLAZA_TABLES } from "./map";
import type { PersonId } from "./people";
import { DUELS_PER_CHAPTER, EPILOGUE_CHAPTER, winsIn, type Road } from "./road";
import { roundsPlayed, TOURNAMENTS } from "./tournament";

type Facing = "north" | "south" | "east" | "west";

/** Uma pessoa no lugar em que ela está agora. */
export interface Resident {
  id: PersonId;
  cell: Cell;
  facing: Facing;
}

const at = (id: PersonId, x: number, z: number, facing: Facing): Resident => ({ id, cell: [x, z], facing });

const ALWAYS = [at("bishop", 19, 8, "south"), at("vendor", 21, 10, "south"), at("kid", 12, 15, "north")];
/** A campeã do mundo visita a praça até virar rival. */
const CHAMPION = at("sylvie", 14, 8, "south");
/** A praça em cada capítulo. */
const TOWN_PEOPLE: Record<number, readonly Resident[]> = {
  1: [at("vendor", 21, 10, "south"), ...PLAZA_TABLES.map(({ host, board: [x, z], side }) =>
    at(host, x + side, z, side < 0 ? "east" : "west"))],
  2: [...ALWAYS, CHAMPION, at("vance", 7, 7, "south")],
  3: [...ALWAYS, CHAMPION, at("theory", 11, 7, "west"), at("champion", 7, 7, "south")],
  4: [...ALWAYS, at("theory", 11, 7, "west"), at("champion", 7, 7, "south"), at("speed", 14, 10, "east")],
  5: [...ALWAYS, at("champion", 7, 7, "south"), at("speed", 14, 10, "east")],
};

/** Depois da final o salão fecha, e a festa vai para a praça com quem jogou. */
const PARTY: Partial<Record<number, readonly Resident[]>> = {
  2: [at("master", 11, 10, "west"), at("champion", 9, 8, "east")],
  3: [at("master", 11, 10, "west"), at("vance", 9, 12, "east"), at("tom", 17, 13, "west")],
  4: [at("master", 11, 10, "west"), at("sylvie", 14, 8, "south"), at("carl", 9, 12, "east"), at("kit", 17, 13, "west")],
};

/** A partir da invasão, os amigos de toda a história estão na praça. Os primeiros são os que mais importam. */
const FRIENDS = [
  at("theory", 14, 9, "south"),
  at("champion", 9, 8, "east"),
  at("speed", 14, 11, "east"),
  at("presto", 7, 8, "south"),
  at("penny", 17, 9, "north"),
  at("vance", 19, 11, "south"),
  at("decimal", 17, 13, "east"),
  at("fortuna", 9, 12, "east"),
  at("sylvie", 13, 4, "south"),
  at("philidor", 5, 9, "east"),
  at("anderssen", 3, 8, "east"),
  at("morphy", 23, 14, "west"),
  at("gwen", 3, 9, "east"),
  at("carl", 9, 16, "south"),
  at("tom", 20, 12, "south"),
  at("kit", 23, 8, "west"),
  at("bea", 13, 18, "north"),
  at("hugo", 6, 11, "south"),
];
const INVADERS = [at("scout", 22, 11, "south"), at("inspector", 16, 8, "south"), at("overlord", 9, 10, "east")];
/** Antes do último duelo, o Victor guarda a cadeira da pessoa, e o Inspetor confere da ponta da mesa. */
const KEEPERS = [
  at("master", 13, 12, "north"),
  at("scout", 22, 11, "south"),
  at("inspector", 10, 8, "south"),
  at("overlord", 9, 10, "east"),
  at("victor", ...CHAIR, "west"),
];
const INVASION = 6;
/** Quantos amigos aparecem em um aparelho com menos fôlego. */
export const FEWER_FRIENDS = 8;

/** Nos torneios, o Mestre da Praça é o árbitro. Na última rodada, a praça vem assistir. */
const ARBITER = at("master", 11, 2, "south");
const AUDIENCE = [at("kid", 5, 3, "east"), at("bishop", 12, 4, "west")];

const LEGENDS = [
  at("philidor", 4, 6, "west"),
  at("anderssen", 9, 4, "west"),
  at("morphy", 9, 8, "west"),
  at("theory", 12, 3, "west"),
  at("master", 6, 2, "south"),
];

/** Quem está em cada lugar, neste capítulo. */
export function peopleIn(place: PlaceId, road: Road, chapter: number): Resident[] {
  const party = winsIn(chapter, road) === DUELS_PER_CHAPTER ? PARTY[chapter] : undefined;
  if (place === "town" && party) return [...TOWN_PEOPLE[chapter], ...party];
  const guests = place === "hall" || chapter < INVASION ? hallPeople(road, chapter) : [];
  if (place === "hall") return guests;
  const people =
    chapter < INVASION
      ? TOWN_PEOPLE[chapter]
      : // Depois do final, o Mestre e o Pete ficam cada um em uma cadeira.
        [...ALWAYS, ...(chairIsKept(road, chapter) ? KEEPERS : [chapter < EPILOGUE_CHAPTER ? at("master", 11, 12, "north") : at("master", ...CHAIR, "west"), ...INVADERS]), ...FRIENDS];
  return people.filter(({ id }) => !guests.some((guest) => guest.id === id));
}

/** Em um torneio, cada um vai para a mesa da rodada, e o lugar da pessoa fica vazio. */
function hallPeople(road: Road, chapter: number): Resident[] {
  const tournament = TOURNAMENTS[chapter];
  if (!tournament) return chapter === 5 ? LEGENDS : [];
  const last = tournament.rounds.length - 1;
  const played = roundsPlayed(tournament, road);
  // Depois da final, todos ficam onde terminaram.
  const seated = tournament.rounds[Math.min(played, last)].flatMap(({ players }, board) =>
    players.map((id, side): Resident | null => {
      const [x, z] = BOARDS[board];
      return id === "you" ? null : at(id, x + (side ? 1 : -1), z, side ? "west" : "east");
    }),
  );
  return [ARBITER, ...(played < last ? [] : AUDIENCE), ...seated.filter((resident) => resident !== null)];
}

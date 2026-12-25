import { TOWN, type Cell, type PlaceId } from "@/core/road/map";

// O que a cidade lembra só neste navegador, fora do progresso.
/** Onde a pessoa parou. */
const PLACE_KEY = "blundercoach.place";
/** O último capítulo cuja abertura ela já leu. */
const CHAPTER_KEY = "blundercoach.chapter";
/** Até que rodada do torneio ela já viu a tabela. */
const ROUND_KEY = "blundercoach.round";

export interface Spot {
  place: PlaceId;
  cell: Cell;
}

export function readPlace(): Spot {
  const saved = read(PLACE_KEY);
  // Antes de existir o salão, só a casa era guardada.
  const { place, cell } = (Array.isArray(saved) ? { cell: saved } : (saved ?? {})) as Partial<Spot>;
  if (!Array.isArray(cell) || !cell.every(Number.isInteger)) return { place: "town", cell: TOWN.start };
  return { place: place === "hall" ? "hall" : "town", cell: [cell[0], cell[1]] };
}

export function savePlace(spot: Spot) {
  save(PLACE_KEY, spot);
}

export function readRound() {
  return Number(read(ROUND_KEY) ?? -1);
}

export function saveRound(round: number) {
  save(ROUND_KEY, round);
}

export function readChapter() {
  return Number(read(CHAPTER_KEY) ?? 1);
}

export function saveChapter(chapter: number) {
  save(CHAPTER_KEY, chapter);
}

export function forgetTown() {
  try {
    for (const key of [PLACE_KEY, CHAPTER_KEY, ROUND_KEY]) localStorage.removeItem(key);
  } catch {
    // Sem armazenamento não há o que apagar.
  }
}

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sem armazenamento, a pessoa volta para o começo da cidade.
  }
}

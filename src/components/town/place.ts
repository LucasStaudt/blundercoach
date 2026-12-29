import { readProgress } from "@/components/play/useProgress";
import { DIFFICULTIES, type Difficulty } from "@/core/road/road";
import { TOWN, type Cell, type PlaceId } from "@/core/road/map";

// O que a cidade lembra só neste navegador, fora do progresso.
/** Onde a pessoa parou. */
const DESTINATION = "blundercoach.winter";
const DREAM = "blundercoach.dream";

export function readDestination(mode: Difficulty) {
  const code = read(slot(DESTINATION, mode));
  return typeof code === "string" && /^[A-Z]{2}$/.test(code) ? code : undefined;
}

export function saveDestination(mode: Difficulty, code: string) {
  save(slot(DESTINATION, mode), code);
}

export function watchedDream(mode: Difficulty) {
  return read(slot(DREAM, mode)) === true;
}

export function finishDream(mode: Difficulty) {
  save(slot(DREAM, mode), true);
}

/** Já viu o Victor correr até a cadeira vazia. */
const CHAIR_KEY = "blundercoach.chair";

export function sawChair(mode: Difficulty) {
  return read(slot(CHAIR_KEY, mode)) === true;
}

export function finishChair(mode: Difficulty) {
  save(slot(CHAIR_KEY, mode), true);
}

const PLACE_KEY = "blundercoach.place";
/** O último capítulo cuja abertura ela já leu. */
const CHAPTER_KEY = "blundercoach.chapter";
/** Até que rodada do torneio ela já viu a tabela. */
const ROUND_KEY = "blundercoach.round";

export function runSuffix(mode: Difficulty) {
  const replay = readProgress().road.replays?.[mode];
  return replay?.active ? ".plus." + replay.started : "";
}
const slot = (key: string, mode: Difficulty) => (mode === "medium" ? key : key + "." + mode) + runSuffix(mode);

export interface Spot {
  place: PlaceId;
  cell: Cell;
}

export function readPlace(mode: Difficulty = "medium"): Spot {
  const saved = read(slot(PLACE_KEY,mode));
  // Antes de existir o salão, só a casa era guardada.
  const { place, cell } = (Array.isArray(saved) ? { cell: saved } : (saved ?? {})) as Partial<Spot>;
  if (!Array.isArray(cell) || !cell.every(Number.isInteger)) return { place: "town", cell: TOWN.start };
  return { place: place === "hall" ? "hall" : "town", cell: [cell[0], cell[1]] };
}

export function savePlace(spot: Spot, mode: Difficulty = "medium") {
  save(slot(PLACE_KEY,mode), spot);
}

export function readRound(mode: Difficulty = "medium") {
  return Number(read(slot(ROUND_KEY,mode)) ?? -1);
}

export function saveRound(round: number, mode: Difficulty = "medium") {
  save(slot(ROUND_KEY,mode), round);
}

export function readChapter(mode: Difficulty = "medium") {
  return Number(read(slot(CHAPTER_KEY,mode)) ?? 1);
}

export function saveChapter(chapter: number, mode: Difficulty = "medium") {
  save(slot(CHAPTER_KEY,mode), chapter);
}

export function forgetTown() {
  try {
    for (const entry of Object.keys(localStorage)) {
      if (entry.startsWith("town-traveler-")) localStorage.removeItem(entry);
    }
    for (const key of [PLACE_KEY, CHAPTER_KEY, ROUND_KEY, DESTINATION, DREAM, CHAIR_KEY]) {
      for (const mode of DIFFICULTIES) {
        const name = mode === "medium" ? key : key+"."+mode;
        localStorage.removeItem(name);
        for (const entry of Object.keys(localStorage)) if (entry.startsWith(name+".plus.")) localStorage.removeItem(entry);
      }
    }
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

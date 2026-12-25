import { DUEL_IDS, type DuelId } from "../chess/duel";
import { COUNTRIES, NO_COUNTRY } from "./countries";
import { parseLook, type Look } from "./looks";

export interface Hero {
  name: string;
  look: Look;
  /** Código do país, ou NO_COUNTRY. */
  country: string;
}

/** O que guardamos do Road To GM. */
export interface Road {
  /** Fica vazio até a pessoa criar o personagem. */
  hero: Hero | null;
  /** Os duelos vencidos, na ordem. */
  won: readonly DuelId[];
}

export const EMPTY_ROAD: Road = { hero: null, won: [] };
export const MAX_NAME = 16;

export function cleanName(name: string) {
  return name.replace(/\s+/g, " ").trim().slice(0, MAX_NAME).trim();
}

/** Os duelos de cada capítulo. O personagem cresce de um para o outro. */
export const CHAPTERS = [
  ["kid", "bishop", "master"],
  ["speed", "theory", "champion"],
] as const satisfies readonly (readonly DuelId[])[];

/** Em que capítulo a pessoa está, contando a partir de 1. Quem venceu tudo fica no último. */
export function chapterOf(road: Road): number {
  const duel = nextDuel(road);
  return duel ? CHAPTERS.findIndex((duels: readonly DuelId[]) => duels.includes(duel)) + 1 : CHAPTERS.length;
}

/** O próximo duelo da história, ou null quando ela acabou. */
export function nextDuel({ won }: Road): DuelId | null {
  return DUEL_IDS.find((id) => !won.includes(id)) ?? null;
}

/** Dá para jogar o próximo e repetir os que já venceu. */
export function canPlay(road: Road, duel: DuelId) {
  return road.won.includes(duel) || duel === nextDuel(road);
}

export function winDuel(road: Road, duel: DuelId): Road {
  return road.won.includes(duel) ? road : { ...road, won: [...road.won, duel] };
}

/** Junta dois aparelhos: vale o personagem do primeiro, e nenhum duelo vencido se perde. */
export function mergeRoad(a: Road, b: Road): Road {
  return b.won.reduce<Road>(winDuel, { hero: a.hero ?? b.hero, won: a.won });
}

/** Lê o que foi salvo. O texto pode ter sido mexido, então nada é dado como certo. */
export function parseRoad(saved: unknown): Road {
  const { hero, won } = (saved ?? {}) as { hero?: Partial<Hero>; won?: unknown };
  const name = typeof hero?.name === "string" ? cleanName(hero.name) : "";
  const look = parseLook(hero?.look);
  const country = hero?.country ?? NO_COUNTRY;
  return {
    hero:
      name && look
        ? { name, look, country: COUNTRIES.includes(country) ? country : NO_COUNTRY }
        : null,
    won: Array.isArray(won) ? DUEL_IDS.filter((id) => won.includes(id)) : [],
  };
}

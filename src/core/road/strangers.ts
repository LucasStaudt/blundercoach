import { COUNTRIES } from "./countries";
import type { Home } from "./rankedPeople";

/** Alguém que só existe nas listas. */
export interface Stranger {
  name: string;
  rating: number;
  /** Só quem vem de outro país. Os outros são do país da pessoa. */
  country?: string;
}

/** Quanta gente cada lista acrescenta à anterior, e entre quais ratings. */
const CROWDS: Record<Home, { count: number; low: number; high: number }> = {
  city: { count: 150, low: 330, high: 1070 },
  region: { count: 105, low: 960, high: 1570 },
  country: { count: 125, low: 1480, high: 2270 },
  world: { count: 124, low: 2240, high: 2780 },
  galaxy: { count: 110, low: 2450, high: 2985 },
};
/** Quanto mais alto, menos gente perto do topo. */
const STEEPNESS = 1.7;

// Os sobrenomes são inventados, juntando duas palavras, para ninguém parecer um jogador de verdade.
const FIRST = `
  Abby Adaeze Alma Amir Anouk Aroha Arun Basil Bianca Bo Bruna Cato Chidi Clara Dalia Davi Dora Edda Elio Emeka
  Esra Farah Felix Flora Goran Greta Hana Hector Ibrahim Ida Inês Ivo Jamal Joana Jun Kaia Kofi Lars Leila Lin
  Lucia Malik Mateo Mei Milo Nadia Nia Noor Olga Omar Otto Paz Priya Quinn Rafa Rosa Sami Selma Taro Tess
  Tiago Uma Vera Wanda Xavi Yara Yusuf Zara Zeca Zuri
`.trim().split(/\s+/);
const SURNAME_STARTS = `
  Apple Biscuit Bramble Button Candle Cinder Cobble Copper Crumb Custard Feather Ginger Kettle Lantern Marble
  Mitten Muffin Noodle Paper Pepper Pickle Pocket Puddle Rattle Teacup Thimble Toffee Tumble Velvet Whistle
`.trim().split(/\s+/);
const SURNAME_ENDS = "bottom brook by dale ford moon more pot shoe stone ton well wick wood worth".split(" ");
const ALIEN_NAMES = "Blip Bzzt Fnord Glorp Hmm Kweeb Mung Oop Plim Quee Skree Splot Thrum Uvv Vloop Wub Xop Yib Zorb Zzyx".split(" ");
const ALIEN_ENDS = [
  "the Damp", "the Loud", "the Punctual", "of the Nine Lamps", "of Ring Four", "of the Small Moon", "Junior", "the Second", "the Upside Down", "(and Sons)",
];

/** As pessoas de um lugar são sempre as mesmas, em qualquer aparelho. */
const crowds = new Map<Home, readonly Stranger[]>();
export function strangersOf(home: Home): readonly Stranger[] {
  const known = crowds.get(home);
  if (known) return known;
  const { count, low, high } = CROWDS[home];
  const random = createRandom(home.length * 7919 + home.charCodeAt(0));
  const names = namesFor(home, count, random);
  const crowd = names.map((name, index): Stranger => {
    const height = (1 - index / count) ** STEEPNESS;
    const rating = Math.round(low + (high - low) * height - random() * 4);
    return home === "world" ? { name, rating, country: COUNTRIES[Math.floor(random() * COUNTRIES.length)] } : { name, rating };
  });
  crowds.set(home, crowd);
  return crowd;
}

function namesFor(home: Home, count: number, random: () => number) {
  const pick = (list: readonly string[]) => list[Math.floor(random() * list.length)];
  const names = new Set<string>();
  while (names.size < count) {
    names.add(home === "galaxy" ? `${pick(ALIEN_NAMES)} ${pick(ALIEN_ENDS)}` : `${pick(FIRST)} ${pick(SURNAME_STARTS)}${pick(SURNAME_ENDS)}`);
  }
  return [...names];
}

/** Um sorteio que se repete igual para a mesma semente (mulberry32). */
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };
}

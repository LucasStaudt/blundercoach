/**
 * O tabuleiro muda sozinho durante a partida. Tudo sai de um número sorteado no começo: a mesma
 * semente dá sempre o mesmo mapa, então a partida pode ser salva, refeita e calculada adiante.
 * As casas são números de 0 (a1) a 63 (h8).
 */
export const MAP_EVENTS = ["volcano", "river", "quake", "whirlwind"] as const;
export type MapEventKind = (typeof MAP_EVENTS)[number];

/** O primeiro aviso aparece depois de duas rodadas. */
const FIRST_WARNING = 4;
/** O aviso vem duas rodadas antes. */
const WARNING = 4;
/** De quanto em quanto tempo começa outro acontecimento. Cada um dura até o seguinte. */
const PERIOD = 8;
/** No meio do acontecimento ele se mexe de novo: a lava se espalha, vem outra onda, sobem mais pedras. */
export const SECOND_WAVE = 4;

export interface MapEvent {
  kind: MapEventKind;
  /** Quando o aviso aparece, quando começa e quando acaba, em lances desde o início. */
  warned: number;
  start: number;
  end: number;
  /** As casas que mudam no começo e as que mudam no meio. */
  first: readonly number[];
  second: readonly number[];
  /** Para que lado a água leva as peças: 1 é para a coluna h. */
  flow: 1 | -1;
}

export interface MapAction {
  kind: "fire" | "rock" | "wave";
  squares: readonly number[];
  until: number;
  flow: 1 | -1;
}

const RIVER = Array.from({ length: 16 }, (_, index) => 24 + index);

/** O mapa de uma partida. Vai sendo desenhado conforme a partida avança. */
export class LivingMap {
  private readonly events: MapEvent[] = [];
  private readonly actions = new Map<number, MapAction>();

  constructor(readonly seed: number) {}

  /** O acontecimento em vigor neste momento. */
  active(ply: number): MapEvent | null {
    const index = Math.floor((ply - FIRST_WARNING - WARNING) / PERIOD);
    return index >= 0 ? this.event(index) : null;
  }

  /** O próximo, se o aviso dele já apareceu. */
  coming(ply: number): MapEvent | null {
    const next = this.event(Math.max(0, Math.floor((ply - FIRST_WARNING - WARNING) / PERIOD) + 1));
    return ply >= next.warned ? next : null;
  }

  /** O que o tabuleiro faz quando a partida chega a este lance. */
  actionAt(ply: number): MapAction | null {
    const event = this.active(ply);
    if (!event || (ply !== event.start && ply !== event.start + SECOND_WAVE)) return null;
    const known = this.actions.get(ply);
    if (known) return known;
    if (event.kind === "whirlwind") return null;
    const kind = event.kind === "volcano" ? "fire" : event.kind === "quake" ? "rock" : "wave";
    const squares = ply === event.start ? event.first : event.second;
    const action: MapAction = { kind, squares, until: event.end, flow: event.flow };
    this.actions.set(ply, action);
    return action;
  }

  /** A outra ponta do redemoinho, se houver um nesta casa agora. */
  whirlExit(square: number, ply: number): number | null {
    const event = this.active(ply);
    if (event?.kind !== "whirlwind") return null;
    const index = event.first.indexOf(square);
    return index < 0 ? null : event.first[1 - index];
  }

  private event(index: number): MapEvent {
    while (this.events.length <= index) this.events.push(this.draw(this.events.length));
    return this.events[index];
  }

  private draw(index: number): MapEvent {
    const random = randomFrom(this.seed, index);
    const start = FIRST_WARNING + WARNING + index * PERIOD;
    const kind = shuffled(this.seed, Math.floor(index / MAP_EVENTS.length))[index % MAP_EVENTS.length];
    const pick = (count: number) => Math.floor(random() * count);
    const flow = random() < 0.5 ? 1 : -1;
    // Tudo é espelhado entre os dois lados do tabuleiro, para o mapa não ajudar nenhum.
    const pair = (file: number, rank: number) => [rank * 8 + file, (7 - rank) * 8 + file];
    let first: number[] = [];
    let second: number[] = [];
    if (kind === "volcano") {
      const file = 1 + pick(6);
      const rank = 2 + pick(2);
      first = pair(file, rank);
      second = pair(file + flow, rank);
    } else if (kind === "quake") {
      const file = pick(8);
      const rank = 2 + pick(2);
      first = pair(file, rank);
      second = pair((file + 2 + pick(5)) % 8, 5 - rank);
    } else if (kind === "whirlwind") {
      // Uma ponta em cada metade, trocadas de lado: quem entra sai do outro lado do tabuleiro.
      const file = pick(8);
      const rank = 2 + pick(2);
      first = [rank * 8 + file, (7 - rank) * 8 + (7 - file)];
    } else {
      first = second = RIVER;
    }
    return { kind, warned: start - WARNING, start, end: start + PERIOD, first, second, flow };
  }
}

/** Os quatro acontecimentos vêm sempre antes de algum se repetir. */
function shuffled(seed: number, bag: number): MapEventKind[] {
  const random = randomFrom(seed, -1 - bag);
  const kinds = [...MAP_EVENTS];
  for (let index = kinds.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1));
    [kinds[index], kinds[swap]] = [kinds[swap], kinds[index]];
  }
  return kinds;
}

/** Um sorteio que se repete igual para os mesmos números. */
function randomFrom(seed: number, salt: number) {
  let state = (Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) + Math.imul(salt + 1000, 0xc2b2ae35)) | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export const drawSeed = (random: () => number = Math.random) => Math.floor(random() * 2 ** 31);

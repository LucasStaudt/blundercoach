/**
 * O cenário muda o tabuleiro sozinho durante a partida. Tudo sai de um número sorteado no começo: a
 * mesma semente dá sempre o mesmo mapa, então a partida pode ser salva, refeita e calculada adiante.
 * As casas são números de 0 (a1) a 63 (h8).
 */
export const SCENES = ["volcano", "sea", "glacier", "storm"] as const;
export type Scene = (typeof SCENES)[number];

export type MapEventKind = "lava" | "tide" | "iceberg" | "bolts";

/** O que cada cenário faz. */
export const SCENE_EVENT: Readonly<Record<Scene, MapEventKind>> = {
  volcano: "lava",
  sea: "tide",
  glacier: "iceberg",
  storm: "bolts",
};

/** Acontece a cada quatro rodadas, com aviso uma rodada antes. */
const FIRST = 8;
const PERIOD = 8;
const WARNING = 2;

export interface MapEvent {
  kind: MapEventKind;
  /** Quando o aviso aparece, quando acontece e quando vem o próximo, em lances desde o início. */
  warned: number;
  start: number;
  end: number;
  squares: readonly number[];
  /** Para que lado a maré leva as peças: 1 é para a coluna h. */
  flow: 1 | -1;
}

export class LivingMap {
  private readonly events: MapEvent[] = [];

  constructor(
    readonly scene: Scene,
    readonly seed: number,
  ) {}

  /** O último acontecimento que já começou. */
  active(ply: number): MapEvent | null {
    const index = Math.floor((ply - FIRST) / PERIOD);
    return index >= 0 ? this.event(index) : null;
  }

  /** O próximo, se o aviso dele já apareceu. */
  coming(ply: number): MapEvent | null {
    const next = this.event(Math.max(0, Math.floor((ply - FIRST) / PERIOD) + 1));
    return ply >= next.warned ? next : null;
  }

  /** O que começa neste lance. */
  startingAt(ply: number): MapEvent | null {
    return ply >= FIRST && (ply - FIRST) % PERIOD === 0 ? this.active(ply) : null;
  }

  private event(index: number): MapEvent {
    while (this.events.length <= index) this.events.push(this.draw(this.events.length));
    return this.events[index];
  }

  private draw(index: number): MapEvent {
    const random = randomFrom(this.seed, index);
    const pick = (count: number) => Math.floor(random() * count);
    const kind = SCENE_EVENT[this.scene];
    const start = FIRST + index * PERIOD;
    const flow = random() < 0.5 ? 1 : -1;
    // Tudo é espelhado entre os dois lados do tabuleiro, para o mapa não ajudar nenhum.
    const pair = (file: number, rank: number) => [rank * 8 + file, (7 - rank) * 8 + file];
    /** Pares em colunas diferentes, espalhados pelas quatro fileiras do meio. */
    const pairs = (count: number) => {
      const files = Array.from({ length: 8 }, (_, file) => file);
      return Array.from({ length: count }, () => pair(files.splice(pick(files.length), 1)[0], 2 + pick(2))).flat();
    };
    const squares = {
      lava: () => {
        const file = 1 + pick(6);
        const rank = 2 + pick(2);
        return [...pair(file, rank), ...pair(file + flow, rank)];
      },
      iceberg: () => pairs(2),
      bolts: () => pairs(2),
      // A maré alterna entre o meio e as fileiras em volta dele.
      tide: () => (index % 2 === 0 ? [3, 4] : [2, 5]).flatMap((rank) => Array.from({ length: 8 }, (_, file) => rank * 8 + file)),
    }[kind]();
    return { kind, warned: start - WARNING, start, end: start + PERIOD, squares, flow };
  }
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

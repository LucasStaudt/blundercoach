/** Uma casa do mapa: coluna (x) e linha (z). O z cresce para baixo, na direção da câmera. */
export type Cell = readonly [x: number, z: number];
/** Um retângulo de casas, com as duas pontas incluídas. */
export type Area = readonly [x1: number, z1: number, x2: number, z2: number];
/** O nome de um modelo dentro dos arquivos de public/town. */
type Placed = readonly [model: string, x: number, z: number];

export type PlaceId = "town" | "hall";

/** Uma passagem para outro lugar. Quem pisa nela sai na casa `arrive` de lá. */
export interface Door {
  cell: Cell;
  to: PlaceId;
  arrive: Cell;
}

export interface TownMap {
  width: number;
  height: number;
  start: Cell;
  /** Modelos do tamanho do lugar inteiro, já na posição certa. */
  floors: readonly string[];
  /** Dentro de uma casa não há grama, mata nem lago. */
  indoor: boolean;
  square: Area | null;
  pond: Area | null;
  flagpole: Cell | null;
  paths: readonly Area[];
  flowerBeds: readonly Area[];
  /** O chão ocupado pelas casas, ou pelas paredes. */
  buildings: readonly Area[];
  fences: readonly Area[];
  houses: readonly Placed[];
  trees: readonly Placed[];
  objects: readonly Placed[];
  /** Varais de bandeirinhas, de uma ponta à outra. */
  bunting: readonly (readonly [Cell, Cell])[];
  doors: readonly Door[];
  /** De onde se lê a tabela do torneio na parede. */
  scoreboard: Cell | null;
}

/** A cidade onde o Road To GM começa. É a mesma em todos os países, só a bandeira muda. */
export const TOWN: TownMap = {
  width: 26,
  height: 20,
  start: [12, 12],
  floors: ["pedras", "praca"],
  indoor: false,
  square: [9, 6, 16, 11],
  pond: [18, 13, 22, 16],
  flagpole: [15, 12],
  paths: [
    [0, 8, 25, 9],
    [12, 0, 13, 19],
    [5, 7, 5, 7],
    [19, 7, 19, 7],
    [4, 16, 11, 17],
    [17, 10, 17, 12],
    [6, 10, 6, 11],
  ],
  flowerBeds: [
    [9, 14, 10, 14],
    [15, 4, 15, 4],
  ],
  buildings: [
    [2, 3, 8, 6],
    [16, 2, 22, 6],
    [3, 13, 7, 15],
  ],
  fences: [[14, 17, 24, 17]],
  houses: [
    ["clube", 5, 4.5],
    ["igreja", 19, 4],
    ["mercearia", 5, 14],
  ],
  trees: [
    ["arvore", 3, 1],
    ["pinheiro", 9, 1],
    ["arvore", 15, 1],
    ["pinheiro", 24, 2],
    ["arvore", 24, 6],
    ["pinheiro", 1, 13],
    ["arvore", 1, 17],
    ["pinheiro", 24, 12],
    ["arvore", 16, 15],
    ["arbusto", 9, 5],
    ["arbusto", 24, 15],
  ],
  objects: [
    ["mesa", 10, 10],
    ["poste", 9, 7],
    ["poste", 16, 7],
    ["banco", 14, 6],
    ["barraca", 22, 10],
    ["placa", 17, 7],
  ],
  bunting: [],
  doors: [],
  scoreboard: null,
};

/** A porta do clube de xadrez, que só abre no dia do torneio. */
const CLUB_DOOR: Cell = [5, 7];
/** As mesas do torneio, da primeira à última. */
export const BOARDS: readonly Cell[] = [[8, 4], [3, 6], [8, 8], [13, 6]];

/** O salão do clube, onde o torneio regional acontece. */
export const HALL: TownMap = {
  width: 17,
  height: 11,
  start: [5, 9],
  floors: ["salao", "tapete"],
  indoor: true,
  square: null,
  pond: null,
  flagpole: null,
  paths: [],
  flowerBeds: [],
  // A última fileira é parede, menos no capacho da saída.
  buildings: [[0, 0, 16, 0], [0, 10, 4, 10], [6, 10, 16, 10]],
  fences: [],
  houses: [],
  trees: [],
  objects: [
    ...BOARDS.map(([x, z]): Placed => ["mesa", x, z]),
    ["banco", 2, 1],
    ["banco", 3, 1],
    ["vaso", 0, 1],
    ["vaso", 16, 1],
    ["vaso", 0, 9],
    ["vaso", 16, 9],
    ["trofeu", 14, 1],
    ["relogios", 11, 1],
  ],
  bunting: [[[0, 1], [4.5, 1]], [[11.5, 1], [16, 1]]],
  doors: [{ cell: [5, 10], to: "town", arrive: [5, 8] }],
  scoreboard: [8, 1],
};

/** Cada lugar, no capítulo em que a pessoa está. No segundo, a cidade se enfeita e o clube abre. */
export function mapOf(place: PlaceId, chapter: number): TownMap {
  if (place === "hall") return HALL;
  if (chapter < 2) return TOWN;
  return {
    ...TOWN,
    bunting: [[[9, 7], [16, 7]]],
    doors: [{ cell: CLUB_DOOR, to: "hall", arrive: HALL.start }],
  };
}

/** O salão só existe a partir do segundo capítulo. */
export function placeIn(chapter: number, place: PlaceId): PlaceId {
  return chapter < 2 ? "town" : place;
}

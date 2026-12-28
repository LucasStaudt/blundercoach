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

/** O que muda na paisagem fora de casa. */
export type Land = "home" | "harbor" | "snow";

export interface TownMap {
  land: Land;
  width: number;
  height: number;
  start: Cell;
  /** Dentro de uma casa não há grama, mata nem lago. */
  indoor: boolean;
  square: Area | null;
  plazaTables?: typeof PLAZA_TABLES;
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
  land: "home",
  width: 26,
  height: 20,
  start: [12, 12],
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

/** A porta do clube de xadrez, que só abre do segundo ao quinto capítulo. */
const CLUB_DOOR: Cell = [5, 7];

/** O litoral do regional: o mar fica atrás das casas, e o caminho do norte vira um píer. */
const HARBOR: TownMap = {
  ...TOWN,
  land: "harbor",
  pond: [-16, -16, 41, 1],
  buildings: [[2, 3, 8, 6], [17, 3, 21, 5]],
  houses: [["clube", 5, 4.5], ["mercearia", 19, 4]],
  fences: [],
  flowerBeds: [],
  trees: [],
  objects: [...TOWN.objects.filter(([name]) => name !== "mesa"), ["mesa", 10, 10], ["banco", 9, 15]],
};
/** Coqueiros e guarda-sóis da praia. */
export const PALMS: readonly Cell[] = [[1, 5], [10, 4], [15, 3], [23, 5], [1, 12], [6, 13], [20, 13], [24, 16], [3, 17], [17, 16]];
export const PARASOLS: readonly Cell[] = [[8, 13], [16, 13], [22, 15], [4, 15]];

/** A terra gelada do nacional. O lago congelou. */
const SNOW: TownMap = {
  ...TOWN,
  land: "snow",
  start: [12, 12],
  houses: TOWN.houses,
  flowerBeds: [],
  trees: TOWN.trees.map(([, x, z]): Placed => ["pinheiro", x, z]),
};
export const SNOWMEN: readonly Cell[] = [[9, 14], [17, 15]];
/** As mesas do torneio, da primeira à última. */
export const BOARDS: readonly Cell[] = [[8, 4], [3, 6], [8, 8], [13, 6]];

/** O salão do clube, onde o torneio regional acontece. */
export const CLUB_EXIT: Cell = [5, 8];
const HALL: TownMap = {
  land: "home",
  width: 17,
  height: 11,
  start: [5, 9],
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
  bunting: [],
  doors: [{ cell: [5, 10], to: "town", arrive: CLUB_EXIT }],
  scoreboard: [8, 1],
};

/** No capítulo das lendas, o livro de onde elas saíram fica no lugar da tabela. */
const LEGENDS_HALL: TownMap = {
  ...HALL,
  objects: [...HALL.objects, ["livro", 11, 3]],
  scoreboard: null,
};

// The original marble board remains the centre of the championship gardens.
const GARDENS: TownMap = {
  ...TOWN,
  paths: [...TOWN.paths, [10, 2, 15, 5], [8, 8, 17, 9], [10, 12, 15, 13]],
  flowerBeds: [[9, 14, 11, 14], [14, 14, 16, 14], [10, 5, 10, 5], [15, 5, 15, 5]],
  objects: [
    ...TOWN.objects.filter(([name]) => name !== "banco"),
    ["fonte", 10, 4], ["fonte", 15, 4],
    ["poste", 10, 2], ["poste", 15, 2],
    ["banco", 9, 13], ["banco", 16, 13],
  ],
  bunting: [[[10, 2], [15, 2]]],
};

// One source for the scenery, seats, click targets and table directory.
export const PLAZA_TABLES = [
  { host: "kid", board: [10, 9], side: -1, duel: "kid", game: "Pawn race" },
  { host: "bishop", board: [16, 9], side: 1, duel: "bishop", game: "Three pawns vs. a bishop" },
  { host: "master", board: [13, 7], side: 1, duel: "master", game: "Qualifier \u00b7 Bishops vs. knights" },
  { host: "victor", board: [10, 12], side: -1, duel: null, game: "Friendly \u00b7 Rival match" },
  { host: "sylvie", board: [16, 12], side: 1, duel: "simul", game: "Bonus \u00b7 Survive 15 moves" },
] as const;

const PLAZA: TownMap = {
  ...TOWN,
  square: [8, 7, 19, 14],
  plazaTables: PLAZA_TABLES,
  pond: [20, 13, 23, 16],
  flagpole: [19, 12],
  flowerBeds: [[9, 15, 10, 15], [15, 4, 15, 4], [15, 15, 16, 15]],
  objects: [
    ...PLAZA_TABLES.map(({ board }): Placed => ["mesa", ...board]),
    ["poste", 8, 7], ["poste", 19, 7], ["poste", 8, 14], ["poste", 19, 14],
    ["banco", 10, 7], ["banco", 16, 7], ["barraca", 22, 10], ["placa", 20, 8],
  ],
};

const AWAY: Partial<Record<number, TownMap>> = { 2: HARBOR, 3: SNOW };
const CLUB_CHAPTERS = { first: 2, last: 5 };
const LEGENDS_CHAPTER = 5;

/** Cada lugar, no capítulo em que a pessoa está. */
export function mapOf(place: PlaceId, chapter: number): TownMap {
  if (place === "hall") return chapter === LEGENDS_CHAPTER ? LEGENDS_HALL : { ...HALL, land: AWAY[chapter]?.land ?? "home" };
  if (chapter < CLUB_CHAPTERS.first) return PLAZA;
  if (chapter > CLUB_CHAPTERS.last) return GARDENS;
  return {
    ...(AWAY[chapter] ?? GARDENS),
    bunting: chapter >= 4 ? GARDENS.bunting : [[[9, 7], [16, 7]]],
    doors: [{ cell: CLUB_DOOR, to: "hall", arrive: HALL.start }],
  };
}

/** O salão só abre enquanto há torneio ou lendas nele. */
export function placeIn(chapter: number, place: PlaceId): PlaceId {
  return chapter < CLUB_CHAPTERS.first || chapter > CLUB_CHAPTERS.last ? "town" : place;
}

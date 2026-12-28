import { PALMS, PARASOLS, SNOWMEN, type Area, type Cell, type TownMap } from "./map";

/** O que dá para pisar. Só regras: quem desenha a cidade é components/town/scene. */
export interface World {
  isFree: (cell: Cell) => boolean;
  /** Na diagonal, as duas casas do lado também precisam estar livres, para não cortar quina. */
  canStep: (from: Cell, dx: number, dz: number) => boolean;
  /** O menor caminho até a primeira casa que serve, sem contar a de partida. */
  findPath: (from: Cell, arrived: (cell: Cell) => boolean) => Cell[] | null;
}

const DIAGONAL_COST = Math.SQRT2;
const STEPS: readonly Cell[] = [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]];

const keyOf = ([x, z]: Cell) => `${x},${z}`;

export function cellsOf([x1, z1, x2, z2]: Area): Cell[] {
  const cells: Cell[] = [];
  for (let x = x1; x <= x2; x++) for (let z = z1; z <= z2; z++) cells.push([x, z]);
  return cells;
}

export function sameCell(a: Cell, b: Cell) {
  return a[0] === b[0] && a[1] === b[1];
}

export function isBeside(a: Cell, b: Cell) {
  return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) === 1;
}

function present<T>(value: T | null): T[] {
  return value === null ? [] : [value];
}

/** Caminhos, praça e lago: onde não nasce grama. */
export function pavedCells(map: TownMap): Set<string> {
  return new Set([...map.paths, ...present(map.square), ...present(map.pond)].flatMap(cellsOf).map(keyOf));
}

/** As cercas se abrem onde passa um caminho. */
export function fenceCells(map: TownMap): Cell[] {
  const paved = pavedCells(map);
  return map.fences.flatMap(cellsOf).filter((cell) => !paved.has(keyOf(cell)));
}

export function createWorld(map: TownMap, people: readonly Cell[]): World {
  // Onde o caminho passa por cima da água, há um píer.
  const paths = new Set(map.paths.flatMap(cellsOf).map(keyOf));
  const water = present(map.pond).flatMap(cellsOf).filter((cell) => !paths.has(keyOf(cell)));
  const areas = [...[...map.buildings, ...map.flowerBeds].flatMap(cellsOf), ...water];
  const extras = map.indoor ? [] : map.land === "harbor" ? [...PALMS, ...PARASOLS] : map.land === "snow" ? SNOWMEN : [];
  const things = [...map.trees, ...map.objects].map(([, x, z]): Cell => [x, z]);
  const blocked = new Set([...areas, ...things, ...fenceCells(map), ...present(map.flagpole), ...extras, ...people].map(keyOf));

  const isFree = (cell: Cell) =>
    cell[0] >= 0 && cell[1] >= 0 && cell[0] < map.width && cell[1] < map.height && !blocked.has(keyOf(cell));

  const canStep = ([x, z]: Cell, dx: number, dz: number) =>
    isFree([x + dx, z + dz]) && (dx === 0 || dz === 0 || (isFree([x + dx, z]) && isFree([x, z + dz])));

  function findPath(from: Cell, arrived: (cell: Cell) => boolean) {
    const costs = new Map([[keyOf(from), 0]]);
    const previous = new Map<string, Cell>();
    const done = new Set<string>();
    const open: Cell[] = [from];
    while (open.length > 0) {
      const nearest = open.reduce((best, cell, index) =>
        costs.get(keyOf(cell))! < costs.get(keyOf(open[best]))! ? index : best, 0);
      const [cell] = open.splice(nearest, 1);
      if (done.has(keyOf(cell))) continue;
      done.add(keyOf(cell));
      if (arrived(cell)) return traceBack(cell, previous);
      for (const [dx, dz] of STEPS) {
        if (!canStep(cell, dx, dz)) continue;
        const next: Cell = [cell[0] + dx, cell[1] + dz];
        const cost = costs.get(keyOf(cell))! + (dx && dz ? DIAGONAL_COST : 1);
        if (cost >= (costs.get(keyOf(next)) ?? Infinity)) continue;
        costs.set(keyOf(next), cost);
        previous.set(keyOf(next), cell);
        open.push(next);
      }
    }
    return null;
  }

  return { isFree, canStep, findPath };
}

function traceBack(end: Cell, previous: Map<string, Cell>) {
  const path: Cell[] = [];
  for (let cell: Cell | undefined = end; cell && previous.has(keyOf(cell)); cell = previous.get(keyOf(cell))) {
    path.unshift(cell);
  }
  return path;
}

/** Para onde andar quando a pessoa toca em alguém: a casa vizinha mais perto, venha de onde vier. */
export function pathToTalk(world: World, from: Cell, person: Cell) {
  return world.findPath(from, (cell) => isBeside(cell, person));
}

/**
 * Quanto a câmera gira, em radianos, para mostrar os dois lados de uma conversa. Quando um está na
 * frente do outro, quem fala ficaria escondido. Um ao lado do outro, ela nem se mexe.
 */
export function talkAngle([x1, z1]: Cell, [x2, z2]: Cell, limit: number) {
  const angle = x1 === x2 ? Math.PI / 2 : Math.atan((z1 - z2) / (x2 - x1));
  return Math.min(limit, Math.max(-limit, angle));
}

import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { BOARDS, type TownMap } from "@/core/road/map";
import { writePoints } from "@/core/road/tournament";
import type { Row } from "../standings";
import { cutouts, fireMap, illustration, pool } from "./vale";

// O salão do torneio é o mesmo do sonho que abre a história: as paredes foram montadas com pedaços de
// public/town/dream-hall.webp, e o chão usa o mármore da praça.

/** A cor em que as paredes somem, no alto. */
export const HALL_NIGHT = "#081416";
const WALL = { height: 4.4, back: 0.3, front: 9.5 };
/** A grade da entrada é um pedaço da galeria da parede lateral, medido na própria imagem, de 0 a 1. */
const RAIL = { height: 0.5, left: 0.075, right: 0.2, bottom: 0.345, top: 0.462 };
/** A lousa na parede. O texto cabe dentro da moldura. */
const SLATE = { x: 8, y: 2.02, width: 5.5, height: 1.64, frame: [6.05, 2.58], lift: 0.23 } as const;
const PIXELS = 200;
const COLORS = { ink: "#14251f", paper: "#f7ead0", gold: "#e9b552", green: "#12382c" };
/** Largura e altura de cada móvel. */
const SIZES: Record<string, [number, number]> = {
  mesa: [1.45, 1.04], banco: [1.38, 0.86], vaso: [0.8, 1.09], trofeu: [0.98, 1.97], relogios: [1.5, 1.14], livro: [0.88, 1.21],
};
/** Onde ficam as tochas, pintadas nas paredes. */
const TORCHES = [[0.1, 1.1], [4.4, 1.1], [11.6, 1.1], [15.9, 1.1], [0.3, 5.1], [15.7, 5.1], [0.4, 7.9], [15.6, 7.9]] as const;

export type HallArt = Awaited<ReturnType<typeof hallArt>>;

export async function hallArt() {
  const names = ["salao-parede", "salao-lateral", "tapete", "placar", "jade", "ivory", ...Object.keys(SIZES)];
  return Object.fromEntries(await Promise.all(names.map(async (name) => [name, await illustration(name)] as const)));
}

interface HallOptions {
  /** A tabela do torneio. Sem torneio, a janela grande fica à mostra e as mesas não têm número. */
  rows: readonly Row[] | null;
  font: string;
  /** No mundial, cada mesa ganha um anel de ouro no chão. */
  world: boolean;
}

export function addHall(scene: THREE.Scene, map: TownMap, art: HallArt, { rows, font, world }: HallOptions) {
  const middle = (map.width - 1) / 2;
  const depth = WALL.front - WALL.back;
  scene.add(createFloor(art, map.width, depth), createEdge(map.width, depth));
  scene.add(createWalls(art, map.width, depth), createRail(art["salao-lateral"], map));

  const carpet = flat(art.tapete, 5, 3);
  carpet.position.set(middle, 0.02, 4);
  scene.add(carpet);
  for (const { cell } of map.doors) scene.add(createMat(cell[0], cell[1]));

  const fire = fireMap();
  for (const [x, z] of TORCHES) scene.add(pool(fire, x, z, 3.4, 2.8, 0.42));
  // A luz da lua entra pela janela grande.
  const moon = pool(fire, middle, 2.6, 7, 6, 0.2);
  moon.material.color.set("#6fd0ff");
  scene.add(moon);

  const props = cutouts(scene, "#f1e6d6");
  for (const [name, x, z] of map.objects) if (SIZES[name]) props.put(art[name], x, z + 0.26, ...SIZES[name], true);
  if (world) for (const [x, z] of BOARDS) scene.add(createRing(x, z), pool(fire, x, z, 4.4, 3.8, 0.3));
  if (rows) {
    scene.add(createSlate(art.placar), createStandings(rows, font));
    BOARDS.forEach(([x, z], index) => {
      props.put(createSign(String(index + 1), font), x, z - 0.5, SIGN.width, SIGN.height, true);
    });
  }
  return { update: props.update };
}

const lit = (map: THREE.Texture, color: THREE.ColorRepresentation = "#ffffff") => new THREE.MeshBasicMaterial({ map, color });

function flat(texture: THREE.Texture, width: number, depth: number) {
  return new THREE.Mesh(new THREE.PlaneGeometry(width, depth).rotateX(-Math.PI / 2), lit(texture, "#e9dccb"));
}

/** O miolo liso dos mármores da praça, com filetes de ouro, como no salão do sonho. */
function createFloor(art: HallArt, width: number, depth: number) {
  const tiles = 4;
  const texture = paint(tiles, tiles, (pen, size) => {
    const side = size / tiles;
    for (let x = 0; x < tiles; x++) {
      for (let z = 0; z < tiles; z++) {
        const image = ((x + z) % 2 ? art.ivory : art.jade).image as HTMLImageElement;
        const [from, part] = [image.width * 0.29, image.width * 0.42];
        pen.save();
        pen.translate((x + 0.5) * side, (z + 0.5) * side);
        pen.rotate((((x * 5 + z * 3) % 4) * Math.PI) / 2);
        pen.drawImage(image, from, from, part, part, -side / 2, -side / 2, side, side);
        // O verde do sonho puxa mais para o azul que o da praça.
        pen.fillStyle = (x + z) % 2 ? "rgba(120, 116, 104, 0.16)" : "rgba(38, 92, 88, 0.34)";
        pen.fillRect(-side / 2, -side / 2, side, side);
        pen.restore();
      }
    }
    pen.strokeStyle = "#b98a45";
    pen.lineWidth = side * 0.028;
    for (let line = 0; line <= tiles; line++) {
      pen.strokeRect(line * side, -10, 0, size + 20);
      pen.strokeRect(-10, line * side, size + 20, 0);
    }
  });
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(width / tiles, depth / tiles);
  // A primeira fileira de casas começa junto da parede.
  texture.offset.set(0, (-WALL.front + 0.5 + depth) / tiles);
  const floor = flat(texture, width, depth);
  floor.material.color.set("#c4c0b0");
  floor.position.set((width - 1) / 2, 0, WALL.back + depth / 2);
  return floor;
}

/** O degrau de madeira escura na frente do salão. */
function createEdge(width: number, depth: number) {
  const step = new THREE.Mesh(new THREE.BoxGeometry(width, 0.5, 0.2), new THREE.MeshBasicMaterial({ color: "#3a2115" }));
  step.position.set((width - 1) / 2, -0.25, WALL.back + depth + 0.1);
  return step;
}

function createWalls(art: HallArt, width: number, depth: number) {
  const walls = new THREE.Group();
  const back = new THREE.Mesh(new THREE.PlaneGeometry(width, WALL.height), lit(art["salao-parede"]));
  back.position.set((width - 1) / 2, WALL.height / 2, WALL.back);
  walls.add(back);
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(depth, WALL.height), lit(art["salao-lateral"], "#d9d4cc"));
    wall.position.set((width - 1) / 2 + (side * width) / 2, WALL.height / 2, WALL.back + depth / 2);
    wall.rotation.y = (-side * Math.PI) / 2;
    walls.add(wall);
  }
  return walls;
}

/** A grade baixa da frente, com a passagem aberta na porta. */
function createRail(texture: THREE.Texture, map: TownMap) {
  const pieces: THREE.BufferGeometry[] = [];
  const doors = map.doors.map(({ cell }) => cell[0]);
  const step = 1;
  for (let x = 0; x < map.width; x++) {
    if (doors.includes(x)) continue;
    const piece = new THREE.PlaneGeometry(step, RAIL.height).translate(x, RAIL.height / 2, WALL.front);
    const uv = piece.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      const along = x % 2 ? 1 - uv.getX(i) : uv.getX(i);
      uv.setXY(i, THREE.MathUtils.lerp(RAIL.left, RAIL.right, along), THREE.MathUtils.lerp(RAIL.bottom, RAIL.top, uv.getY(i)));
    }
    pieces.push(piece);
  }
  const rail = new THREE.Mesh(mergeGeometries(pieces), lit(texture));
  rail.renderOrder = 5;
  return rail;
}

function createMat(x: number, z: number) {
  const texture = paint(1.1, 1, (pen, width, height) => {
    pen.fillStyle = COLORS.green;
    pen.fillRect(0, 0, width, height);
    pen.strokeStyle = COLORS.gold;
    pen.lineWidth = 7;
    pen.strokeRect(12, 12, width - 24, height - 24);
    pen.lineWidth = 2;
    pen.strokeRect(24, 24, width - 48, height - 48);
  });
  const mat = flat(texture, 1.1, 1);
  mat.position.set(x, 0.012, z);
  return mat;
}

function createRing(x: number, z: number) {
  const ring = new THREE.Group();
  const gold = new THREE.MeshBasicMaterial({ color: "#c79546" });
  for (const [inner, outer] of [[1.36, 1.42], [1.26, 1.285]]) {
    ring.add(new THREE.Mesh(new THREE.RingGeometry(inner, outer, 72).rotateX(-Math.PI / 2), gold));
  }
  ring.position.set(x, 0.03, z);
  return ring;
}

function createSlate(texture: THREE.Texture) {
  const [width, height] = SLATE.frame;
  const slate = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: texture, transparent: true }));
  slate.position.set(SLATE.x, SLATE.y + SLATE.lift, WALL.back + 0.04);
  return slate;
}

function createStandings(rows: readonly Row[], font: string) {
  const texture = paint(SLATE.width, SLATE.height, (pen, width, height) => {
    const line = height / 4;
    pen.font = `${line * 0.56}px ${font}`;
    rows.forEach(({ place, name, points, you }, index) => {
      const left = index < 4 ? 26 : width / 2 + 26;
      const right = left + width / 2 - 52;
      const y = line * ((index % 4) + 0.5);
      if (you) {
        pen.fillStyle = COLORS.gold;
        pen.fillRect(left - 14, y - line * 0.42, right - left + 28, line * 0.84);
      }
      pen.fillStyle = you ? COLORS.ink : COLORS.paper;
      pen.textAlign = "left";
      pen.fillText(`${place}  ${name}`, left, y, right - left - 70);
      pen.textAlign = "right";
      pen.fillText(writePoints(points), right, y);
    });
  });
  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(SLATE.width, SLATE.height),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true }),
  );
  board.position.set(SLATE.x, SLATE.y, WALL.back + 0.06);
  board.renderOrder = 1;
  return board;
}

const SIGN = { width: 0.62, height: 2.05 };

/** Um escudo com o número da mesa, em uma haste fina atrás dela. */
function createSign(text: string, font: string) {
  return paint(SIGN.width, SIGN.height, (pen, width, height) => {
    const metal = pen.createLinearGradient(width / 2 - 5, 0, width / 2 + 5, 0);
    metal.addColorStop(0, "#5d3c1c");
    metal.addColorStop(0.4, "#d9a552");
    metal.addColorStop(1, "#4a2d14");
    pen.fillStyle = metal;
    pen.fillRect(width / 2 - 4, width, 8, height - width - 8);
    pen.beginPath();
    pen.ellipse(width / 2, height - 10, 22, 8, 0, 0, Math.PI * 2);
    pen.fill();
    const [left, right, top] = [8, width - 8, 8];
    pen.beginPath();
    pen.moveTo(left, top + 10);
    pen.quadraticCurveTo(width / 4, top + 12, width / 2, top);
    pen.quadraticCurveTo((width * 3) / 4, top + 12, right, top + 10);
    pen.lineTo(right, width * 0.66);
    pen.quadraticCurveTo(right - 4, width * 0.98, width / 2, width * 1.14);
    pen.quadraticCurveTo(left + 4, width * 0.98, left, width * 0.66);
    pen.closePath();
    pen.fillStyle = COLORS.green;
    pen.fill();
    pen.lineWidth = 13;
    pen.strokeStyle = "#2b190e";
    pen.stroke();
    pen.lineWidth = 7;
    pen.strokeStyle = COLORS.gold;
    pen.stroke();
    pen.fillStyle = COLORS.paper;
    pen.textAlign = "center";
    pen.font = `${width * 0.62}px ${font}`;
    pen.fillText(text, width / 2, width * 0.57);
  });
}

function paint(width: number, height: number, draw: (pen: CanvasRenderingContext2D, width: number, height: number) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width * PIXELS;
  canvas.height = height * PIXELS;
  const pen = canvas.getContext("2d")!;
  pen.textBaseline = "middle";
  draw(pen, canvas.width, canvas.height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

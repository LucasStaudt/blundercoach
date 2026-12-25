import * as THREE from "three";
import type { TownMap } from "@/core/road/map";
import { cellsOf, fenceCells, pavedCells } from "@/core/road/world";
import { createGrass, createGround, createPond } from "./ground";
import type { Models } from "./models";

/** Sorteio com semente: a cidade nasce igual em toda visita. */
export type Random = () => number;
/** O relógio que move a grama e a água. */
export type Time = { value: number };

type Placement = [x: number, z: number, turn?: number, scale?: number];

const FULL_TURN = Math.PI * 2;
const WOODS = 40;

export function createRandom(seed: number): Random {
  let state = seed;
  return () => ((state = (state * 16807) % 2147483647) - 1) / 2147483646;
}

export function addLights(scene: THREE.Scene, touch: boolean) {
  scene.add(new THREE.HemisphereLight("#dcefff", "#a9b48a", 1.75));
  const sun = new THREE.DirectionalLight("#ffe2b0", 3.1);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(touch ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 15, bottom: -15, near: 1, far: 60 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 2.5;
  scene.add(sun, sun.target);
  return sun;
}

/** Monta tudo o que não se mexe. Devolve a grama, que aparelhos lentos podem rarear. Dentro de casa não há. */
export function addScenery(scene: THREE.Scene, models: Models, map: TownMap, time: Time, touch: boolean) {
  const random = createRandom(11);
  for (const name of map.floors) {
    const floor = models.find(name);
    floor.castShadow = false;
    scene.add(floor);
  }
  for (const [name, x, z] of map.houses) {
    const house = models.find(name);
    house.position.set(x, 0, z);
    scene.add(house);
  }

  const copies = new Map<string, Placement[]>();
  const put = (name: string, ...placement: Placement) => {
    copies.set(name, [...(copies.get(name) ?? []), placement]);
  };
  for (const [name, x, z] of map.trees) put(name, x, z, random() * FULL_TURN, 0.95 + random() * 0.3);
  for (const [name, x, z] of map.objects) put(name, x, z);
  for (const [x, z] of fenceCells(map)) put("cerca", x, z);
  for (const [x, z] of map.flowerBeds.flatMap(cellsOf)) put("flores", x, z, random() * FULL_TURN, 1.05);
  if (!map.indoor) plantWoods(map, random, put);
  for (const [name, placements] of copies) scene.add(repeat(models, name, placements));

  if (map.indoor) return null;
  if (map.pond) scene.add(createGround(map.pond), ...createPond(map.pond, time, random));
  const grass = createGrass(map, time, random, touch ? 24 : 42);
  scene.add(grass);
  return grass;
}

/** A mata em volta da cidade, sem fechar as estradas que saem dela. */
function plantWoods(map: TownMap, random: Random, put: (name: string, ...placement: Placement) => void) {
  const paved = pavedCells(map);
  for (let i = 0; i < WOODS; i++) {
    const x = -9 + random() * (map.width + 18);
    const z = -10 + random() * (map.height + 16);
    if (x > -1.5 && x < map.width + 0.5 && z > -1.5 && z < map.height + 0.5) continue;
    const edge = [clampTo(x, map.width), clampTo(z, map.height)];
    if (paved.has(edge.join())) continue;
    put(random() < 0.7 ? "arvore" : "pinheiro", x, z, random() * FULL_TURN, 1 + random() * 0.4);
  }
}

export function clampTo(value: number, size: number) {
  return Math.min(size - 1, Math.max(0, Math.round(value)));
}

/** Muitas cópias do mesmo modelo, desenhadas de uma vez só. */
function repeat(models: Models, name: string, placements: readonly Placement[]) {
  const source = models.find(name) as THREE.Mesh;
  const copies = new THREE.InstancedMesh(source.geometry, models.material, placements.length);
  const spot = new THREE.Object3D();
  placements.forEach(([x, z, turn = 0, scale = 1], index) => {
    spot.position.set(x, 0, z);
    spot.rotation.y = turn;
    spot.scale.setScalar(scale);
    spot.updateMatrix();
    copies.setMatrixAt(index, spot.matrix);
  });
  copies.castShadow = copies.receiveShadow = true;
  copies.frustumCulled = false;
  return copies;
}

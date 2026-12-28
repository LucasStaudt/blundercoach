import * as THREE from "three";
import type { TownMap } from "@/core/road/map";
import { LANDS } from "./lands";

/** Sorteio com semente: a cidade nasce igual em toda visita. */
export type Random = () => number;
/** O relógio que move a grama e a água. */
export type Time = { value: number };

export function addLights(scene: THREE.Scene, touch: boolean, map: TownMap) {
  const colors = LANDS[map.land];
  scene.add(new THREE.HemisphereLight(colors.ambient, "#a9b48a", 1.75));
  const sun = new THREE.DirectionalLight(colors.sun, 3.1);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(touch ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 15, bottom: -15, near: 1, far: 60 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 2.5;
  scene.add(sun, sun.target);
  return sun;
}

export function clampTo(value: number, size: number) {
  return Math.min(size - 1, Math.max(0, Math.round(value)));
}

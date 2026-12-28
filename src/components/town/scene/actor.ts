import * as THREE from "three";
import type { Cell } from "@/core/road/map";
import { mergeMeshes } from "./paint";

/** O tamanho das pessoas em relação à cidade. */
const SCALE = 1.25;

/** Uma pessoa da cidade, com as partes do corpo que se mexem. */
export interface Actor {
  root: THREE.Object3D;
  body: THREE.Object3D;
  head: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  /** Para onde olha, em radianos. 0 é para a câmera. */
  facing: number;
  /** Alturas de descanso. */
  neck: number;
  hip: number;
}

/** Dá vida a um modelo cujas partes se chamam `name_corpo`, `name_cabeca` e assim por diante. */
export function createActor(root: THREE.Object3D, name: string, [x, z]: Cell, facing = 0): Actor {
  root.position.set(x, 0.05, z);
  root.rotation.y = facing;
  root.scale.setScalar(SCALE);
  const part = (suffix: string) => {
    const found = root.getObjectByName(`${name}_${suffix}`);
    if (!found) throw new Error(`O modelo ${name} não tem ${suffix}.`);
    return found;
  };
  const head = part("cabeca");
  const leftLeg = part("pernaE");
  return {
    root,
    body: part("corpo"),
    head,
    leftArm: part("bracoE"),
    rightArm: part("bracoD"),
    leftLeg,
    rightLeg: part("pernaD"),
    facing,
    neck: head.position.y,
    hip: leftLeg.position.y,
  };
}

/** Quem nunca anda só mexe a cabeça e um braço. O resto vira uma malha só, para a praça cheia não pesar. */
export function settle(actor: Actor, material: THREE.Material) {
  const still = new THREE.Group().add(actor.body, actor.leftLeg, actor.rightLeg, actor.rightArm);
  actor.root.add(mergeMeshes(still, material));
}

/** Vira aos poucos, pelo lado mais curto. */
export function turnTo(actor: Actor, angle: number, dt: number) {
  const turn = Math.PI * 2;
  const gap = ((((angle - actor.facing + Math.PI) % turn) + turn) % turn) - Math.PI;
  actor.facing += gap * Math.min(1, dt * 14);
  actor.root.rotation.y = actor.facing;
}

/** Pernas e braços no passo, com `effort` de 0 (parado) a 1. */
export function walk(actor: Actor, phase: number, effort: number, clock: number) {
  const swing = Math.sin(phase) * effort;
  actor.leftLeg.rotation.x = swing;
  actor.rightLeg.rotation.x = -swing;
  actor.leftArm.rotation.x = -swing * 0.9;
  actor.rightArm.rotation.x = swing * 0.9;
  actor.body.rotation.x = 0.07 * effort;
  actor.body.rotation.y = swing * 0.09;
  actor.head.rotation.z = swing * 0.05;
  const breath = Math.sin(clock * 2.2) * (1 - effort);
  actor.head.position.y = actor.neck + breath * 0.004;
  actor.leftArm.rotation.z = 0.05 + breath * 0.02;
  actor.rightArm.rotation.z = -0.05 - breath * 0.02;
}

/** O balanço de quem está parado. Quem está falando mexe a cabeça. */
export function idle(actor: Actor, clock: number, talking: boolean) {
  const sway = Math.sin(clock * 1.6 + actor.root.position.x);
  actor.head.rotation.z = sway * 0.04;
  actor.leftArm.rotation.x = sway * 0.1;
  actor.head.position.y = actor.neck + (talking ? Math.abs(Math.sin(clock * 9)) * 0.02 : 0);
}

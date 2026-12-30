import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { regalia } from "./cast";
import { seasonOf, type Road } from "@/core/road/road";
import type { Look } from "@/core/road/looks";
import type { Age } from "../ages";
import { figure, wardrobe } from "./adventurer";
import { HALF_STEP, player } from "./rig";

function traveler(model: THREE.Group, age: Age, look: Look, road:Road) {
  const root = new THREE.Group();
  const height = { kid: 1.1, teen: 1.22, adult: 1.34 }[age];
  const scale = height / (.74 * 191);
  model.scale.setScalar(scale);
  model.scale.x *= { slim: .93, medium: 1, broad: 1.12 }[look.build];
  root.add(model);
  const animate = player(model, -1);
  regalia(model, road, look);
  let yaw: number | undefined;
  let stride = 0, weight = 0;
  const stepLength = 2 * HALF_STEP * scale;
  return {
    root, height, speed: stepLength * 4,
    pose(angle: number, distance: number, dt: number, clock: number, calm: boolean) {
      yaw ??= angle;
      const delta = angle - yaw;
      yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * (calm ? 1 : 1 - Math.exp(-20 * dt));
      const moving = distance > 0;
      weight = THREE.MathUtils.damp(weight, Number(moving), moving ? 22 : 13, dt);
      stride = (stride + Math.PI * distance / stepLength) % (2 * Math.PI);
      animate(clock, stride, weight, yaw);
    },
    dispose() {
      model.traverse(part => {
        if (part instanceof THREE.SkinnedMesh) part.skeleton.dispose();
      });
    },
  };
}

export async function createWalker(look: Look, age: Age, useModel: boolean,road:Road) {
  const gear=seasonOf(road).equipped;
  look={...look,...(gear.includes("coat") && {outfit:"royal",accent:"#f2b632"}),
    ...(gear.includes("hair") && {hair:"curls",hairColor:"#8951ba"})};
  if (useModel) {
    const { scene } = await new GLTFLoader().loadAsync("/town/traveler.glb");
    return traveler(scene, age, look, road);
  }
  const sprite = figure(await wardrobe(look), age, look.build);
  let phase = 0;
  return {
    ...sprite, speed: 3.45,
    pose(angle: number, distance: number, dt: number, clock: number, calm: boolean) {
      phase = distance ? (phase + Math.PI * distance) % (2 * Math.PI) : 0;
      sprite.pose(angle, phase, distance > 0, clock, false, calm);
    },
  };
}

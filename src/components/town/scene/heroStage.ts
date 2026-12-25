import * as THREE from "three";
import type { Look } from "@/core/road/looks";
import { createActor, idle, type Actor } from "./actor";
import type { Age } from "../ages";
import { loadHero } from "./hero";

/** De onde a câmera olha: o corpo todo ou só a cabeça. */
export type View = "body" | "head";

const EASE = 7;
/** Quanto o personagem vira, em radianos, por pixel arrastado. */
const DRAG = 0.012;
const START_ANGLE = -0.35;

export interface HeroStage {
  /** Mostra outra aparência ou idade. Rejeita se os modelos não baixarem. */
  show: (look: Look, age: Age) => Promise<void>;
  frame: (view: View) => void;
  turn: (angle: number) => void;
  dispose: () => void;
}

/** O palco da tela de criação: o personagem escolhido, girando com o arrastar. */
export function createHeroStage(container: HTMLElement): HeroStage {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  canvas.className = "block size-full cursor-grab touch-pan-y active:cursor-grabbing";
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Your character");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 20);

  scene.add(new THREE.HemisphereLight("#fff6e0", "#6fae86", 1.5));
  const sun = new THREE.DirectionalLight("#ffe9c4", 3.1);
  sun.position.set(-2.8, 4.5, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(1024);
  sun.shadow.normalBias = 0.015;
  Object.assign(sun.shadow.camera, { left: -1.2, right: 1.2, top: 1.5, bottom: -1.2 });
  const back = new THREE.DirectionalLight("#c9f0ff", 0.8);
  back.position.set(2, 2, -3);
  // O tablado é uma casa de tabuleiro.
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.09, 48), new THREE.MeshStandardMaterial({ color: "#3f9d70" }));
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.7, 0.05, 48), new THREE.MeshStandardMaterial({ color: "#e9f8ea" }));
  floor.position.y = 0.005;
  rim.position.y = -0.04;
  floor.receiveShadow = rim.receiveShadow = true;
  scene.add(sun, back, floor, rim);

  let actor: Actor | null = null;
  let angle = START_ANGLE;
  let view: View = "body";
  let height = 1;
  let request = 0;
  const target = { y: 0.6, distance: 4 };
  const now = { ...target };
  let settled = false;

  function aim() {
    if (view === "head" && actor) Object.assign(target, { y: actor.root.scale.y * actor.neck + 0.27, distance: 2.9 });
    else Object.assign(target, { y: height * 0.43, distance: Math.max(1.6, height) * 2.95 });
    // Em um palco estreito, a câmera recua para caber o cabelo.
    target.distance *= Math.max(1, 0.72 / camera.aspect);
  }

  let last = performance.now();
  function draw(time: number) {
    const dt = Math.min(0.05, (time - last) / 1000);
    last = time;
    const ease = settled && !calm ? 1 - Math.exp(-dt * EASE) : 1;
    settled = actor !== null;
    now.y += (target.y - now.y) * ease;
    now.distance += (target.distance - now.distance) * ease;
    camera.position.set(0, now.y + now.distance * 0.13, now.distance);
    camera.lookAt(0, now.y, 0);
    if (actor) {
      actor.root.rotation.y += (angle - actor.root.rotation.y) * (calm ? 1 : 1 - Math.exp(-dt * 12));
      if (!calm) idle(actor, time / 1000, false);
    }
    renderer.render(scene, camera);
  }

  let grabbed: number | null = null;
  const grab = (event: PointerEvent) => {
    grabbed = event.clientX;
    canvas.setPointerCapture(event.pointerId);
  };
  const drag = (event: PointerEvent) => {
    if (grabbed === null) return;
    angle += (event.clientX - grabbed) * DRAG;
    grabbed = event.clientX;
  };
  const release = () => (grabbed = null);
  canvas.addEventListener("pointerdown", grab);
  canvas.addEventListener("pointermove", drag);
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);

  const observer = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = container;
    if (!clientWidth || !clientHeight) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    aim();
  });
  container.prepend(canvas);
  observer.observe(container);
  renderer.setAnimationLoop(draw);

  function clear() {
    if (!actor) return;
    scene.remove(actor.root);
    // As formas ficam guardadas para a próxima troca. Só as tintas são deste personagem.
    actor.root.traverse((part) => {
      if (part instanceof THREE.Mesh) (part.material as THREE.Material).dispose();
    });
    actor = null;
  }

  return {
    async show(look, age) {
      const mine = ++request;
      const model = await loadHero(look, age);
      // Quem clica rápido só vê a última escolha.
      if (mine !== request) return;
      const turned = actor?.root.rotation.y ?? angle;
      clear();
      actor = createActor(model, "hero", [0, 0], turned);
      height = new THREE.Box3().setFromObject(actor.root).max.y;
      scene.add(actor.root);
      aim();
    },
    frame(next) {
      view = next;
      aim();
    },
    turn(by) {
      angle += by;
    },
    dispose() {
      request++;
      renderer.setAnimationLoop(null);
      observer.disconnect();
      clear();
      for (const mesh of [floor, rim]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

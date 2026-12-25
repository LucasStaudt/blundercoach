import * as THREE from "three";
import { mapOf, type Cell, type Door, type PlaceId } from "@/core/road/map";
import { peopleIn, personNamed, type PersonId, type Resident } from "@/core/road/people";
import { chapterOf, type Hero, type Road } from "@/core/road/road";
import { roundsPlayed } from "@/core/road/tournament";
import { createWorld, isBeside, pathToTalk, sameCell, talkAngle } from "@/core/road/world";
import { ageIn } from "../ages";
import { rowsAfter } from "../standings";
import { createActor, idle, turnTo, walk, type Actor } from "./actor";
import { listenToKeys } from "./controls";
import { addHall } from "./hall";
import { loadHero } from "./hero";
import { createBunting, createFlagpole } from "./landmarks";
import { createMiniature } from "./miniature";
import { loadModels, type Models } from "./models";
import { addLights, addScenery } from "./scenery";

const FACING = { south: 0, east: Math.PI / 2, north: Math.PI, west: -Math.PI / 2 };
/** Casas por segundo. */
const SPEED = 4.6;
/** Quão perto de alguém, em pixels, um toque ainda conta como falar com a pessoa. */
const TOUCH_REACH = 44;
/** O mesmo para uma porta. Menor, porque a rua passa bem na frente dela. */
const DOOR_REACH = 30;
const TALK_ZOOM = 0.68;
/** Quanto a câmera pode girar numa conversa, para um não tapar o outro. */
const TALK_TURN = 0.7;
/** Altura do alto da cabeça de quem está em pé. */
const HEAD = 1.55;
/** Distância mínima, em pixels, entre a exclamação e a borda da cena. */
const MARKER_EDGE = 34;
/** Em cima ficam o cartão do personagem e o objetivo, que no celular ocupam duas linhas. */
const MARKER_TOP = { wide: 130, narrow: 200 };
/** Média de milissegundos por quadro a partir da qual o aparelho é considerado lento. */
const SLOW_FRAME = 26;

export interface TownOptions {
  /** Onde a cidade é desenhada. Precisa ter tamanho. */
  container: HTMLElement;
  /** O botão "Talk", que segue quem está por perto. Ao lado da tabela, `data-kind` vira "scoreboard". */
  tip: HTMLElement;
  /** A exclamação do próximo rival. Longe dele, para na borda da cena, do lado certo. */
  marker: HTMLElement;
  place: PlaceId;
  road: Road;
  hero: Hero;
  flagUrl: string | null;
  start: Cell;
  /** Quem ganha a exclamação em cima da cabeça. */
  rival: PersonId | null;
  onTalk: (person: PersonId) => void;
  onScoreboard: () => void;
  /** Pisou numa porta. */
  onLeave: (door: Door) => void;
  onMove: (cell: Cell) => void;
  onProgress: (megabytes: number) => void;
  /** O navegador tomou a placa de vídeo de volta, o que acontece em aparelhos com pouca memória. */
  onLost: () => void;
  signal: AbortSignal;
}

export interface Town {
  /** Fala com quem está ao lado. */
  talk: () => void;
  endTalk: () => void;
  dispose: () => void;
}

export async function createTown(options: TownOptions): Promise<Town> {
  const { container, tip, marker, place, road, signal } = options;
  const chapter = chapterOf(road);
  const map = mapOf(place, chapter);
  const residents = peopleIn(place, road);
  // O personagem e o lugar baixam juntos, e o aviso soma os dois.
  const loaded = [0, 0];
  const count = (file: number) => (megabytes: number) => {
    loaded[file] = megabytes;
    options.onProgress(loaded[0] + loaded[1]);
  };
  const [models, heroModel] = await Promise.all([
    loadModels(chapter, place, count(0), signal),
    loadHero(options.hero.look, ageIn(chapter), count(1)),
  ]);
  const people = await Promise.all(residents.map((resident) => createNeighbor(resident, models)));
  signal.throwIfAborted();
  const touch = matchMedia("(pointer: coarse)").matches;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.createElement("canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-label", `3D ${place === "hall" ? "tournament hall" : "town"}. Use the arrow keys to walk and the space bar to talk.`);
  canvas.className = "block size-full cursor-pointer outline-none";
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const miniature = createMiniature(renderer);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(map.indoor ? "#0b1f19" : "#2c8a57");
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 90);

  const time = { value: 0 };
  const sun = addLights(scene, touch);
  const grass = addScenery(scene, models, map, time, touch);
  if (map.scoreboard) {
    const font = getComputedStyle(container).getPropertyValue("--font-display");
    addHall(scene, rowsAfter(roundsPlayed(road), options.hero), font);
  }
  const landmarks = [
    ...(map.flagpole ? [createFlagpole(map.flagpole, options.flagUrl)] : []),
    ...map.bunting.map(([from, to]) => createBunting(from, to)),
  ];
  // Se o rival está em outro lugar, a exclamação aponta para a porta.
  const rivalCell =
    options.rival && (residents.find(({ id }) => id === options.rival)?.cell ?? map.doors[0]?.cell);
  const world = createWorld(map, residents.map(({ cell }) => cell));

  let here: Cell = world.isFree(options.start) ? options.start : map.start;
  let next: Cell | null = null;
  let progress = 0;
  let route: Cell[] = [];
  /** Com quem falar quando o caminho acabar. */
  let goal: Neighbor | null = null;
  let talking: Neighbor | null = null;
  /** Passou por uma porta: o outro lugar já está abrindo. */
  let left = false;
  /** Pediu para conversar enquanto andava. */
  let eager = false;
  let facing = 0;
  const hero = createActor(heroModel, "hero", here);
  scene.add(...landmarks.map(({ object }) => object), hero.root, ...people.map(({ actor }) => actor.root));

  const keys = listenToKeys(canvas, {
    onTalk() {
      // No meio de um passo, a conversa espera o pé chegar ao chão.
      if (next) eager = true;
      else if (!talking) greet();
    },
    onWalk() {
      eager = false;
      route = [];
      goal = null;
    },
  });

  /** Quem está ao lado, de preferência na direção em que a pessoa olha. */
  function nearby() {
    const beside = people.filter(({ cell }) => isBeside(cell, here));
    return beside.find(({ cell }) => Math.cos(facing - angleTo(here, cell)) > 0.9) ?? beside[0];
  }

  function greet() {
    const person = nearby();
    if (person) talkTo(person);
    else if (atScoreboard()) options.onScoreboard();
  }

  function atScoreboard() {
    return map.scoreboard !== null && (sameCell(map.scoreboard, here) || isBeside(map.scoreboard, here));
  }

  function talkTo(person: Neighbor) {
    talking = person;
    route = [];
    facing = angleTo(here, person.cell);
    options.onTalk(person.id);
  }

  function click(event: MouseEvent) {
    canvas.focus({ preventScroll: true });
    if (talking) return;
    const { left, top, width, height } = canvas.getBoundingClientRect();
    const [x, y] = [event.clientX - left, event.clientY - top];
    const from = next ?? here;
    const [touched] = people
      .map((person) => ({ person, distance: distanceTo(person.cell, x, y) }))
      .sort((a, b) => a.distance - b.distance);
    if (touched.distance < TOUCH_REACH) {
      goal = touched.person;
      route = pathToTalk(world, from, goal.cell) ?? [];
      return;
    }
    const door = map.doors.find(({ cell }) => distanceTo(cell, x, y) < DOOR_REACH);
    if (door) {
      goal = null;
      route = world.findPath(from, (cell) => sameCell(cell, door.cell)) ?? [];
      return;
    }
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
    const ground = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
    if (!ground) return;
    const target: Cell = [Math.round(ground.x), Math.round(ground.z)];
    goal = null;
    route =
      world.findPath(from, (cell) => sameCell(cell, target)) ??
      world.findPath(from, (cell) => isBeside(cell, target)) ??
      [];
  }

  /** Do ponto tocado até a pessoa, contando dos pés à cabeça. */
  function distanceTo(cell: Cell, x: number, y: number) {
    const [feet, head] = [onScreen(cell, 0.2), onScreen(cell, HEAD)];
    return Math.hypot((feet.x + head.x) / 2 - x, y - clamp(y, head.y, feet.y));
  }

  function onScreen([x, z]: Cell, height: number) {
    const point = new THREE.Vector3(x, height, z).project(camera);
    return { x: ((point.x + 1) / 2) * canvas.clientWidth, y: ((1 - point.y) / 2) * canvas.clientHeight };
  }

  /** Decide a próxima casa, pelas teclas ou pelo caminho do clique. */
  function chooseStep(dt: number) {
    const pressed = keys.direction(dt);
    if (pressed) {
      const [dx, dz] = pressed;
      if (!dx && !dz) return;
      facing = Math.atan2(dx, dz);
      // Encostou em uma parede na diagonal: desliza pelo lado livre.
      const options: Cell[] = dx && dz ? [[dx, dz], [dx, 0], [0, dz]] : [[dx, dz]];
      const free = options.find(([x, z]) => world.canStep(here, x, z));
      if (free) step([here[0] + free[0], here[1] + free[1]]);
    } else if (route.length > 0) {
      step(route.shift()!);
    } else if (goal) {
      const person = goal;
      goal = null;
      if (isBeside(person.cell, here)) talkTo(person);
    }
  }

  function step(cell: Cell) {
    facing = angleTo(here, cell);
    next = cell;
  }

  const look = new THREE.Vector3();
  const focus = new THREE.Vector3();
  let distance = 17;
  let zoom = 1;
  let turn = 0;
  let effort = 0;
  let phase = 0;

  /** Segue quem joga, sem mostrar o vazio depois das bordas. Numa conversa, mira entre os dois. */
  function aim() {
    if (talking) {
      const [x, z] = talking.cell;
      // Um pouco para a frente, porque a fala cobre a parte de baixo da cena.
      focus.set((x + here[0]) / 2 + Math.sin(turn) * 0.9, 0, (z + here[1]) / 2 + Math.cos(turn) * 0.9);
      return;
    }
    const { x, z } = hero.root.position;
    focus.set(clamp(x, 4, map.width - 5), 0, clamp(z, 3, map.height - (map.indoor ? 4.5 : 3)));
  }

  function update(dt: number) {
    if (!calm) time.value += dt;
    if (!next && !talking && !left) chooseStep(dt);
    const moving = next !== null;
    if (next) {
      progress += (dt * SPEED) / Math.hypot(next[0] - here[0], next[1] - here[1]);
      if (progress >= 1) {
        here = next;
        next = null;
        progress = 0;
        const door = map.doors.find(({ cell }) => sameCell(cell, here));
        if (door) {
          left = true;
          options.onLeave(door);
        } else {
          options.onMove(here);
          if (eager) greet();
        }
        eager = false;
      }
    }

    effort += ((moving ? 0.85 : 0) - effort) * Math.min(1, dt * 12);
    // Perna curta dá passos mais rápidos.
    const pace = Math.sqrt(0.2 / hero.hip);
    phase += dt * 14.5 * pace;
    const [toX, toZ] = next ?? here;
    hero.root.position.set(
      here[0] + (toX - here[0]) * progress,
      0.05 + Math.abs(Math.sin(phase)) * 0.05 * effort,
      here[1] + (toZ - here[1]) * progress,
    );
    turnTo(hero, facing, dt);
    walk(hero, phase, effort * Math.sqrt(pace), time.value);
    for (const person of people) {
      const spoken = person === talking;
      turnTo(person.actor, spoken ? angleTo(person.cell, here) : FACING[person.facing], dt);
      idle(person.actor, time.value, spoken);
    }
    for (const landmark of landmarks) landmark.update(time.value);

    aim();
    look.lerp(focus, 1 - Math.exp(-dt * 6));
    zoom += ((talking ? TALK_ZOOM : 1) - zoom) * Math.min(1, dt * 4);
    turn += ((talking ? talkAngle(here, talking.cell, TALK_TURN) : 0) - turn) * Math.min(1, dt * 4);
    const back = distance * zoom * 0.7;
    camera.position.set(look.x + Math.sin(turn) * back, distance * zoom * 0.72, look.z + Math.cos(turn) * back);
    camera.lookAt(look.x, 0.3, look.z);
    camera.updateMatrixWorld();
    sun.target.position.set(look.x, 0, look.z - 1);
    sun.position.set(look.x - 13, 16, look.z + 8);
    showTip();
    showMarker();
  }

  function showTip() {
    const person = !talking && !next && !left && nearby();
    const spot = person ? person.cell : !talking && !next && !left && atScoreboard() ? map.scoreboard : null;
    tip.hidden = !spot;
    if (!spot) return;
    tip.dataset.kind = person ? "person" : "scoreboard";
    const { x, y } = onScreen(spot, person ? 1.75 : 1);
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
  }

  function showMarker() {
    marker.hidden = !rivalCell || talking !== null || (!tip.hidden && nearby()?.id === options.rival);
    if (marker.hidden || !rivalCell) return;
    const { clientWidth: width, clientHeight: height } = container;
    const at = onScreen(rivalCell, 2.2);
    const x = clamp(at.x, MARKER_EDGE, width - MARKER_EDGE);
    const top = width < 640 ? MARKER_TOP.narrow : MARKER_TOP.wide;
    // Perto dele, a exclamação só acompanha a cabeça.
    const y = clamp(at.y, at.x === x && at.y > MARKER_EDGE ? MARKER_EDGE : top, height - MARKER_EDGE);
    const away = Math.hypot(at.x - x, at.y - y) > 1;
    marker.dataset.away = String(away);
    marker.style.left = `${x}px`;
    marker.style.top = `${y}px`;
    marker.style.setProperty("--turn", `${away ? Math.atan2(at.y - y, at.x - x) : Math.PI / 2}rad`);
  }

  let quality = 1;
  function resize() {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    const pixelRatio = Math.min(devicePixelRatio, touch ? 1.5 : 1.75) * quality;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    miniature.resize(width, height, pixelRatio);
    camera.aspect = width / height;
    distance = width < height ? 21 : 17;
    camera.updateProjectionMatrix();
  }

  let last = performance.now();
  let slowness = 0;
  let frames = 0;
  function draw(now: number) {
    const elapsed = now - last;
    last = now;
    update(clamp(elapsed / 1000, 0, 0.05));
    miniature.render(scene, camera);
    // Mais que isso é a aba que ficou parada, não o aparelho.
    if (elapsed > 250) return;
    slowness += elapsed;
    if (++frames < 60) return;
    if (slowness / frames > SLOW_FRAME && quality > 0.5) {
      quality *= 0.8;
      if (grass) grass.count = Math.floor(grass.count * 0.7);
      sun.shadow.mapSize.setScalar(Math.max(1024, sun.shadow.mapSize.x / 2));
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
      resize();
    }
    slowness = frames = 0;
  }

  container.prepend(canvas);
  canvas.addEventListener("click", click);
  canvas.addEventListener("webglcontextlost", options.onLost);
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();
  aim();
  look.copy(focus);
  canvas.focus({ preventScroll: true });
  renderer.setAnimationLoop(draw);

  return {
    talk() {
      if (!talking && !next) greet();
    },
    endTalk() {
      talking = null;
      canvas.focus({ preventScroll: true });
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", options.onLost);
      renderer.setAnimationLoop(null);
      observer.disconnect();
      keys.dispose();
      miniature.dispose();
      disposeAll(scene);
      renderer.dispose();
      // Sem isto o navegador segura a placa de vídeo até limpar a memória.
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

interface Neighbor extends Resident {
  actor: Actor;
}

/** Quem já vem pronto do Blender é copiado. Quem usa as partes do herói é montado como ele. */
async function createNeighbor(resident: Resident, models: Models): Promise<Neighbor> {
  const { model } = personNamed(resident.id);
  const [object, name] =
    typeof model === "string" ? [models.find(model).clone(true), model] : [await loadHero(model.look, model.age), "hero"];
  return { ...resident, actor: createActor(object, name, resident.cell, FACING[resident.facing]) };
}

function angleTo(from: Cell, to: Cell) {
  return Math.atan2(to[0] - from[0], to[1] - from[1]);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function disposeAll(scene: THREE.Scene) {
  scene.traverse((part) => {
    if (part instanceof THREE.InstancedMesh) part.dispose();
    if (!(part instanceof THREE.Mesh)) return;
    part.geometry.dispose();
    const materials: THREE.Material[] = Array.isArray(part.material) ? part.material : [part.material];
    for (const material of materials) {
      if ("map" in material && material.map instanceof THREE.Texture) material.map.dispose();
      material.dispose();
    }
  });
}

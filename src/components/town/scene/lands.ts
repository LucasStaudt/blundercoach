import * as THREE from "three";
import { PALMS, PARASOLS, SNOWMEN, type Land, type TownMap } from "@/core/road/map";
import type { Random } from "./scenery";

interface Colors {
  /** O fundo, depois da borda do mundo. */
  sky: string;
  sun: string;
  ambient: string;
  /** Uma camada de cor sobre as casas, os móveis e as plantas. */
  tint: string;
}

/** As cores de cada paisagem. */
export const LANDS: Record<Land, Colors> = {
  home: { sky: "#2c8a57", sun: "#ffe3be", ambient: "#e1e3fc", tint: "#f2e4d0" },
  harbor: { sky: "#1f7f86", sun: "#fff0c8", ambient: "#e2f6ff", tint: "#f2e4d0" },
  snow: { sky: "#5b7fa6", sun: "#ffd9c0", ambient: "#cfe0ff", tint: "#d5dcef" },
};

/** Os desenhos de `public/town/vale` que cada paisagem usa além dos que aparecem em todas. */
export const LAND_ART: Record<Land, readonly string[]> = {
  home: ["grass", "igreja", "arvore", "pinheiro", "arbusto", "flores", "fonte"],
  harbor: ["areia", "beira", "pranchas", "estaca", "farol", "barco1", "barco2", "palmeira1", "palmeira2", "guarda-sol1", "guarda-sol2", "arbusto"],
  snow: ["neve-chao", "gelo", "igreja", "pinheiro", "boneco1", "boneco2"],
};
/** Os que na terra gelada têm uma versão com neve em cima. */
const SNOWY = ["cobbles", "clube", "igreja", "mercearia", "pinheiro"];
export const fileOf = (name: string, land: Land) => (land === "snow" && SNOWY.includes(name) ? `${name}-neve` : name);

export interface Setting {
  scene: THREE.Scene;
  map: TownMap;
  art: Record<string, THREE.Texture>;
  random: Random;
  /** Coloca um desenho em pé. Com `fade`, ele fica transparente quando quem joga passa por trás. */
  put: (name: string, x: number, z: number, width: number, height: number, fade?: boolean) => THREE.Sprite;
  /** O brilho amarelo dos lampiões. */
  glow: THREE.Texture;
}

/** O que só existe nesta paisagem. Devolve o que a move, a cada quadro. */
export function addLand(setting: Setting): (clock: number) => void {
  if (setting.map.land === "harbor") return addHarbor(setting);
  if (setting.map.land === "snow") return addWinter(setting);
  return () => {};
}

const LIGHTHOUSE = { x: 10.2, z: -3.1, width: 2.56, height: 5.4, lamp: 0.765 };
const BOATS = [
  { name: "barco1", x: 16.4, z: -2.1, width: 3.7, height: 2.55 },
  { name: "barco2", x: 22.6, z: -2.2, width: 3.5, height: 2.49 },
  { name: "barco2", x: 4.4, z: -0.5, width: 3.5, height: 2.49 },
];

function addHarbor({ scene, map, art, random, put, glow }: Setting) {
  const wave = createShore(map, art.beira);
  scene.add(wave, ...createPier(map, art.pranchas, put));

  const { x, z, width, height, lamp } = LIGHTHOUSE;
  put("farol", x, z, width, height);
  const light = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false }));
  light.position.set(x, 0.051, z);
  light.renderOrder = 4;
  scene.add(light);

  const boats = BOATS.map((boat) => put(boat.name, boat.x, boat.z, boat.width, boat.height));
  // Além da borda, coqueiros dos dois lados fecham a praia.
  const edges = [5, 8, 11, 14, 17].flatMap((row) => [[-1.7 - random(), row + random()], [map.width + 0.7 + random(), row + random()]]);
  [...PALMS, ...edges].forEach(([px, pz], index) => {
    const tall = 3.35 + random() * 0.7;
    put(index % 2 ? "palmeira2" : "palmeira1", px, pz + 0.21, tall * (index % 2 ? 0.705 : 0.857), tall, true);
  });
  PARASOLS.forEach(([px, pz], index) => put(index % 2 ? "guarda-sol2" : "guarda-sol1", px, pz + 0.26, 2.05, 2.33, true));

  return (clock: number) => {
    wave.position.z = SHORE.z + Math.sin(clock * 0.75) * 0.07;
    boats.forEach((boat, index) => {
      boat.position.y = -0.1 + Math.sin(clock * 1.3 + index * 2) * 0.04;
      boat.material.rotation = Math.sin(clock * 1.1 + index) * 0.018;
    });
    // O clarão do farol cresce e diminui, como se a lâmpada girasse.
    const size = 1.7 + Math.max(0, Math.sin(clock * 0.9)) ** 3 * 1.5;
    light.scale.setScalar(size);
    light.center.set(0.5, 0.5 - (height * lamp) / size);
  };
}

/** A faixa pintada da beira do mar: água rasa, espuma e areia molhada. */
const SHORE = { z: 1.42, depth: 2.7, length: 12.96 };
function createShore(map: TownMap, texture: THREE.Texture) {
  const [left, , right] = map.pond!;
  const width = right - left + 3;
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.set(width / SHORE.length, 1);
  const wave = new THREE.Mesh(
    new THREE.PlaneGeometry(width, SHORE.depth).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: texture, color: "#e4dccb", transparent: true, depthWrite: false }),
  );
  wave.position.set((left + right) / 2, 0.006, SHORE.z);
  return wave;
}

/** De um lado ao outro do caminho do norte, até onde o mar já é fundo. */
const PIER = { left: 11.4, right: 13.6, end: -1.9, start: 2.05, plank: 2.3 };
export const onPier = (map: TownMap, z: number) => map.land === "harbor" && z <= map.pond![3];

function createPier(map: TownMap, wood: THREE.Texture, put: Setting["put"]) {
  const [width, length] = [PIER.right - PIER.left, PIER.start - PIER.end];
  const [x, z] = [(PIER.left + PIER.right) / 2, (PIER.start + PIER.end) / 2];
  wood.wrapS = wood.wrapT = THREE.RepeatWrapping;
  wood.repeat.set(1, length / PIER.plank);
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(width, length).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: wood, color: "#d8c8b6" }));
  deck.position.set(x, 0.03, z);
  const shade = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 0.5, length - 0.9).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: "#04110f", transparent: true, opacity: 0.45, depthWrite: false }),
  );
  shade.position.set(x + 0.12, 0.012, z - 0.6);
  const beams = [PIER.left, PIER.right].map((side) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, length), new THREE.MeshBasicMaterial({ color: "#3b2010" }));
    beam.position.set(side, 0.03, z);
    for (let row = PIER.end + 0.15; row < map.pond![3] + 1; row += 1.18) put("estaca", side, row, 0.33, 0.93);
    return beam;
  });
  return [shade, deck, ...beams];
}

function addWinter({ scene, map, put }: Setting) {
  SNOWMEN.forEach(([x, z], index) => put(index ? "boneco2" : "boneco1", x, z + 0.24, 1.34, 1.8, true));
  const snowfall = createSnowfall(map);
  scene.add(snowfall.object);
  return snowfall.update;
}

const FLAKES = { count: 460, height: 9 };

/** A neve cai em volta do mapa inteiro, sempre com os mesmos flocos. */
function createSnowfall(map: TownMap) {
  const starts = Array.from({ length: FLAKES.count }, (_, i) => ({
    x: ((i * 7.31) % (map.width + 8)) - 4,
    y: (i * 3.77) % FLAKES.height,
    z: ((i * 5.13) % (map.height + 8)) - 4,
  }));
  const points = new THREE.BufferAttribute(new Float32Array(FLAKES.count * 3), 3);
  const place = (clock: number) => {
    starts.forEach(({ x, y, z }, i) => {
      const fall = (((y - clock * 0.8) % FLAKES.height) + FLAKES.height) % FLAKES.height;
      points.setXYZ(i, x + Math.sin(clock * 0.7 + i) * 0.3, fall, z);
    });
    points.needsUpdate = true;
  };
  place(0);
  const shape = new THREE.BufferGeometry().setAttribute("position", points);
  const material = new THREE.PointsMaterial({ map: flake(), size: 0.85, transparent: true, depthWrite: false });
  const object = new THREE.Points(shape, material);
  object.frustumCulled = false;
  object.renderOrder = 5;
  return { object, update: place };
}

/** Um floco redondo e macio. */
function flake() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 32;
  const pen = canvas.getContext("2d")!;
  const soft = pen.createRadialGradient(16, 16, 0, 16, 16, 16);
  soft.addColorStop(0, "#ffffff");
  soft.addColorStop(0.45, "#ffffffd9");
  soft.addColorStop(1, "#ffffff00");
  pen.fillStyle = soft;
  pen.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(canvas);
}

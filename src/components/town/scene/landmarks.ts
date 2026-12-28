import * as THREE from "three";
import type { Cell } from "@/core/road/map";

const GOLD = "#e0a94a";
const FLAG = { width: 0.9, height: 0.675, segments: 14 };
const POLE_HEIGHT = 3.1;

export interface Landmark {
  object: THREE.Object3D;
  update: (clock: number) => void;
}

/** O mastro da praça. Sem `flagUrl`, a bandeira fica lisa. */
export function createFlagpole([x, z]: Cell, flagUrl: string | null): Landmark {
  const object = new THREE.Group();
  object.position.set(x, 0, z);
  const wood = new THREE.MeshStandardMaterial({ color: "#563a23", roughness: 0.7 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, POLE_HEIGHT, 10), wood);
  pole.position.y = POLE_HEIGHT / 2;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.16, 8), new THREE.MeshStandardMaterial({ color: "#8d7b5c" }));
  base.position.y = 0.08;
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.4 }));
  tip.position.y = POLE_HEIGHT + 0.05;

  const cloth = new THREE.MeshStandardMaterial({ color: flagUrl ? "#ffffff" : GOLD, side: THREE.DoubleSide, roughness: 0.9 });
  if (flagUrl) {
    new THREE.TextureLoader().load(flagUrl, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      cloth.map = texture;
      cloth.needsUpdate = true;
    });
  }
  if (!flagUrl) {
    const banner = document.createElement("canvas");
    banner.width = 160;
    banner.height = 120;
    const pen = banner.getContext("2d")!;
    pen.fillStyle = "#741f1c";
    pen.fillRect(0,0,160,120);
    pen.strokeStyle = pen.fillStyle = "#f7d288";
    pen.lineWidth = 4;
    pen.strokeRect(6,6,148,108);
    pen.font = "80px serif";
    pen.textAlign = "center";
    pen.fillText("♜",80,88);
    cloth.color.set("#ffffff");
    cloth.map = new THREE.CanvasTexture(banner);
    cloth.map.colorSpace = THREE.SRGBColorSpace;
  }
  const shape = new THREE.PlaneGeometry(FLAG.width, FLAG.height, FLAG.segments, 1).translate(FLAG.width / 2, 0, 0);
  const flag = new THREE.Mesh(shape, cloth);
  // Virada para a câmera, que olha de cima.
  flag.position.set(0.04, POLE_HEIGHT - FLAG.height / 2 - 0.08, 0);
  flag.rotation.x = -0.35;
  object.add(pole, base, tip, flag);
  for (const part of object.children) part.castShadow = part.receiveShadow = true;

  const points = shape.attributes.position;
  return {
    object,
    update(clock) {
      for (let i = 0; i < points.count; i++) {
        const along = points.getX(i);
        points.setZ(i, Math.sin(along * 5 - clock * 4) * 0.09 * (along / FLAG.width));
      }
      points.needsUpdate = true;
      shape.computeVertexNormals();
    },
  };
}

const BUNTING = { height: 2.35, sag: 0.45, step: 0.34, colors: ["#a8362a", "#d9a441", "#efe0bd", "#1f6a4c"] };

/** O varal de bandeirinhas do torneio, de um poste ao outro. */
export function createBunting([x1, z1]: Cell, [x2, z2]: Cell): Landmark {
  const object = new THREE.Group();
  const count = Math.round(Math.hypot(x2 - x1, z2 - z1) / BUNTING.step);
  const pointAt = (part: number) =>
    new THREE.Vector3(
      x1 + (x2 - x1) * part,
      BUNTING.height - Math.sin(part * Math.PI) * BUNTING.sag,
      z1 + (z2 - z1) * part,
    );
  const line = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, index) => pointAt(index / 12)));
  object.add(new THREE.Mesh(new THREE.TubeGeometry(line, 40, 0.012, 5), new THREE.MeshStandardMaterial({ color: "#f4efdc" })));

  const triangle = new THREE.Shape([[-0.13, 0], [0.13, 0], [0, -0.32]].map(([x, y]) => new THREE.Vector2(x, y)));
  const shape = new THREE.ShapeGeometry(triangle);
  const cloths = BUNTING.colors.map(
    (color) => new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.9 }),
  );
  const flags = Array.from({ length: count }, (_, index) => {
    const flag = new THREE.Mesh(shape, cloths[index % cloths.length]);
    flag.position.copy(pointAt((index + 0.5) / count));
    flag.castShadow = true;
    object.add(flag);
    return flag;
  });
  return {
    object,
    update(clock) {
      flags.forEach((flag, index) => {
        // Um pouco viradas para a câmera, que olha de cima.
        flag.rotation.x = -0.3 + Math.sin(clock * 2.6 + index * 0.7) * 0.16;
      });
    },
  };
}

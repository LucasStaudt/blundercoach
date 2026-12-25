import * as THREE from "three";
import { BOARDS } from "@/core/road/map";
import { writePoints } from "@/core/road/tournament";
import type { Row } from "../standings";

/** O texto da tabela, no lugar do quadro que o Blender deixou vazio na parede. */
const WALL = { x: 8, y: 2.05, z: 0.33, width: 5.9, height: 1.8 };
const PIXELS = 200;
const COLORS = { ink: "#0b1f19", paper: "#fbf6e6", gold: "#ffc24b" };

/** O que só o salão tem: a tabela escrita na parede e o número de cada mesa. */
export function addHall(scene: THREE.Scene, rows: readonly Row[], font: string) {
  scene.add(createScoreboard(rows, font));
  BOARDS.forEach(([x, z], index) => {
    const sign = createSign(String(index + 1), font);
    sign.position.set(x, 0, z - 0.68);
    scene.add(sign);
  });
}

function createScoreboard(rows: readonly Row[], font: string) {
  const texture = paint(WALL.width, WALL.height, (pen, width, height) => {
    const line = height / 4;
    pen.font = `${line * 0.58}px ${font}`;
    rows.forEach(({ place, name, points, you }, index) => {
      const left = index < 4 ? 30 : width / 2 + 30;
      const right = left + width / 2 - 60;
      const y = line * ((index % 4) + 0.5);
      if (you) {
        pen.fillStyle = COLORS.gold;
        pen.fillRect(left - 16, y - line * 0.44, right - left + 32, line * 0.88);
      }
      pen.fillStyle = you ? COLORS.ink : COLORS.paper;
      pen.textAlign = "left";
      pen.fillText(`${place}  ${name}`, left, y, right - left - 70);
      pen.textAlign = "right";
      pen.fillText(writePoints(points), right, y);
    });
  });
  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(WALL.width, WALL.height),
    new THREE.MeshStandardMaterial({ map: texture, transparent: true, roughness: 0.9 }),
  );
  board.position.set(WALL.x, WALL.y, WALL.z);
  return board;
}

/** Uma plaquinha com o número da mesa, atrás dela. */
function createSign(text: string, font: string) {
  const texture = paint(0.5, 0.5, (pen, width, height) => {
    pen.fillStyle = COLORS.gold;
    pen.fillRect(0, 0, width, height);
    pen.fillStyle = COLORS.ink;
    pen.textAlign = "center";
    pen.font = `${height * 0.8}px ${font}`;
    pen.fillText(text, width / 2, height * 0.54);
  });
  const dark = new THREE.MeshStandardMaterial({ color: COLORS.ink, roughness: 0.8 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8), dark);
  pole.position.y = 0.75;
  const card = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.58, 0.05), dark);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshStandardMaterial({ map: texture, roughness: 0.9 }));
  face.position.z = 0.03;
  const head = new THREE.Group().add(card, face);
  // Virada para a câmera, que olha de cima.
  head.position.y = 1.65;
  head.rotation.x = -0.5;
  const sign = new THREE.Group().add(pole, head);
  for (const part of [pole, card]) part.castShadow = part.receiveShadow = true;
  return sign;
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

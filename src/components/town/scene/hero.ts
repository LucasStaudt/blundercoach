import * as THREE from "three";
import type { Look } from "@/core/road/looks";
import type { Age } from "../ages";
import { openScene } from "./models";
import { mergeMeshes } from "./paint";

const FOLDER = "/town/heroes/";
/** Os rostos têm nome em português no Blender. */
const FACE_MODELS: Record<Look["face"], string> = { bright: "viva", smirk: "confiante", calm: "calma", fierce: "feroz" };
const LIMBS = ["bracoE", "bracoD", "pernaE", "pernaD"];
/** Largura do corpo. A cabeça não muda. */
const WIDTHS: Record<Look["build"], number> = { slim: 0.88, medium: 1, broad: 1.17 };

/**
 * Monta o personagem: a roupa da idade, a cabeça e as partes escolhidas, com as cores tingidas na hora.
 * As partes têm os nomes que `createActor` procura, começando com "hero". As formas são só dele, e quem
 * chama libera a memória delas.
 */
export async function loadHero(
  look: Look,
  age: Age,
  { material, count = () => {} }: { material: THREE.Material; count?: (bytes: number) => void },
) {
  const [outfit, head, hair] = await Promise.all([
    openScene("/town/streetwear.bin", count),
    openScene(`${FOLDER}head.bin`, count),
    openScene(`${FOLDER}hair-${look.hair}.bin`, count),
  ]);

  const paints: Record<string, THREE.Color> = {
    fixo: new THREE.Color("#ffffff"),
    pele: new THREE.Color(look.skin),
    cabelo: new THREE.Color(look.hairColor),
    olhos: new THREE.Color(look.eyeColor),
    tecido: new THREE.Color(look.accent),
  };
  const paintOf = (part: THREE.Mesh<THREE.BufferGeometry, THREE.Material>) => {
    const paint = paints[part.material.name];
    if (!paint) throw new Error(`${part.name} usa uma tinta desconhecida.`);
    return paint;
  };
  const take = (scene: THREE.Object3D, name: string) => {
    const part = scene.getObjectByName(name)?.clone(true);
    if (!part) throw new Error(`O personagem não tem ${name}.`);
    return part;
  };

  const root = new THREE.Group();
  const add = (name: string, piece: THREE.Object3D, position: THREE.Vector3) => {
    const mesh = mergeMeshes(piece, material, paintOf);
    const joint = new THREE.Group().add(mesh);
    joint.name = `hero_${name}`;
    joint.position.copy(position);
    root.add(joint);
  };
  const width = WIDTHS[look.build];
  const height = { kid: 0.91, teen: 1.08, adult: 1.23 }[age];
  const frame = { kid: 0.89, teen: 0.95, adult: 1 }[age];
  for (const name of ["corpo", ...LIMBS]) {
    const part = take(outfit, `${look.outfit}_${name}`);
    const position = part.position.clone();
    position.x *= width * frame;
    position.y *= height;
    part.position.set(0, 0, 0);
    // Braços e pernas engrossam menos que o tronco.
    const own = name === "corpo" ? width : 1 + (width - 1) * 0.6;
    part.scale.multiply(new THREE.Vector3(own * frame, height, own * frame));
    add(name, new THREE.Group().add(part), position);
  }

  const skull = new THREE.Group();
  const size = { kid: 0.65, teen: 0.61, adult: 0.58 }[age];
  skull.scale.set(size, size * 1.16, size);
  // Afina o queixo junto com os acessórios antes de encaixar o cabelo.
  skull.add(take(head, "base"), take(head, `face_${FACE_MODELS[look.face]}`));
  if (look.eyewear !== "none") skull.add(take(head, `eyewear_${look.eyewear}`));
  if (look.detail !== "none") skull.add(take(head, `detail_${look.detail}`));
  const face = mergeMeshes(skull, material, paintOf);
  const vertices = face.geometry.getAttribute("position");
  for (let i = 0; i < vertices.count; i++) {
    const y = vertices.getY(i) / skull.scale.y;
    const factor = THREE.MathUtils.smoothstep(y, -0.04, 0.16);
    vertices.setX(i, vertices.getX(i) * (0.72 + 0.28 * factor));
    vertices.setY(i, vertices.getY(i) - 0.012 * (1 - factor));
  }
  const style = take(hair, `hair_${look.hair}`);
  style.scale.multiply(skull.scale);
  const lock = mergeMeshes(new THREE.Group().add(style), material, paintOf);
  const headJoint = new THREE.Group().add(face, lock);
  headJoint.name = "hero_cabeca";
  headJoint.position.y = 0.747 * height;
  root.add(headJoint);
  return root;
}

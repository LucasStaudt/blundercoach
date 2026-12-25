import * as THREE from "three";
import type { Look } from "@/core/road/looks";
import type { Age } from "../ages";
import { createMaterial, loadScene } from "./models";

const FOLDER = "/town/heroes/";
/** Os rostos têm nome em português no Blender. */
const FACE_MODELS: Record<Look["face"], string> = { bright: "viva", smirk: "confiante", calm: "calma", fierce: "feroz" };
const LIMBS = ["bracoE", "bracoD", "pernaE", "pernaD"];
/** Largura do corpo. A cabeça não muda. */
const WIDTHS: Record<Look["build"], number> = { slim: 0.88, medium: 1, broad: 1.17 };

/** O que já foi baixado, para trocar de cabelo e de roupa sem esperar de novo. */
const files = new Map<string, Promise<THREE.Object3D>>();

function open(name: string, count: (bytes: number) => void) {
  let file = files.get(name);
  if (!file) {
    file = loadScene(`${FOLDER}${name}.bin`, count);
    files.set(name, file);
    // Uma queda de conexão não pode impedir a próxima tentativa.
    file.catch(() => files.delete(name));
  }
  return file;
}

/**
 * Monta o personagem: a roupa da idade, a cabeça e as partes escolhidas, com as cores tingidas na hora.
 * As partes têm os nomes que `createActor` procura, começando com "hero".
 */
export async function loadHero(look: Look, age: Age, onProgress: (megabytes: number) => void = () => {}) {
  let bytes = 0;
  const count = (length: number) => {
    bytes += length;
    onProgress(bytes / 1e6);
  };
  const [outfit, head, hair] = await Promise.all([
    open(`outfit-${look.outfit}`, count),
    open("head", count),
    open(`hair-${look.hair}`, count),
  ]);

  const paints: Record<string, THREE.Material> = {
    fixo: createMaterial(),
    pele: createMaterial(look.skin),
    cabelo: createMaterial(look.hairColor),
    olhos: createMaterial(look.eyeColor),
    tecido: createMaterial(look.accent),
  };
  const take = (scene: THREE.Object3D, name: string) => {
    const part = scene.getObjectByName(name)?.clone(true);
    if (!part) throw new Error(`O personagem não tem ${name}.`);
    part.traverse((mesh) => {
      if (!(mesh instanceof THREE.Mesh)) return;
      const paint = paints[mesh.material.name];
      if (!paint) throw new Error(`${name} usa uma tinta desconhecida.`);
      mesh.material = paint;
      mesh.castShadow = mesh.receiveShadow = true;
    });
    return part;
  };

  const root = new THREE.Group();
  const width = WIDTHS[look.build];
  for (const name of ["corpo", ...LIMBS]) {
    const joint = new THREE.Group();
    joint.name = `hero_${name}`;
    const part = take(outfit, `${age}_${name}`);
    joint.position.copy(part.position);
    joint.position.x *= width;
    part.position.set(0, 0, 0);
    // Braços e pernas engrossam menos que o tronco.
    const own = name === "corpo" ? width : 1 + (width - 1) * 0.6;
    part.scale.multiply(new THREE.Vector3(own, 1, own));
    root.add(joint.add(part));
  }

  const neck = outfit.getObjectByName(`${age}_cabeca`);
  if (!neck) throw new Error(`A roupa ${look.outfit} não diz onde fica a cabeça.`);
  const top = new THREE.Group();
  top.name = "hero_cabeca";
  top.position.copy(neck.position);
  const skull = new THREE.Group();
  skull.scale.copy(neck.scale);
  skull.add(take(head, "base"), take(head, `face_${FACE_MODELS[look.face]}`), take(hair, `hair_${look.hair}`));
  if (look.eyewear !== "none") skull.add(take(head, `eyewear_${look.eyewear}`));
  if (look.detail !== "none") skull.add(take(head, `detail_${look.detail}`));
  root.add(top.add(skull));
  return root;
}

import * as THREE from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { PlaceId } from "@/core/road/map";

/** Os modelos feitos no Blender, comprimidos com gltfpack (meshopt) e gzip. Cada capítulo soma um arquivo. */
const FILES = ["/town/models.bin", "/town/chapter-2.bin"];
const HALL = "/town/hall.bin";

export interface Models {
  /** O material de tudo o que veio do Blender. As cores estão nos vértices. */
  material: THREE.Material;
  find: (name: string) => THREE.Object3D;
}

export async function loadModels(
  chapter: number,
  place: PlaceId,
  onProgress: (megabytes: number) => void,
  signal: AbortSignal,
): Promise<Models> {
  let bytes = 0;
  const count = (length: number) => {
    bytes += length;
    onProgress(bytes / 1e6);
  };
  const scenes = await Promise.all([...FILES.slice(0, chapter), ...(place === "hall" ? [HALL] : [])].map((file) => loadScene(file, count, signal)));
  const material = createMaterial();
  for (const scene of scenes) {
    scene.traverse((part) => {
      if (!(part instanceof THREE.Mesh)) return;
      part.material = material;
      part.castShadow = part.receiveShadow = true;
    });
  }
  return {
    material,
    find(name) {
      const model = scenes.map((scene) => scene.getObjectByName(name)).find(Boolean);
      if (!model) throw new Error(`Os arquivos da cidade não têm o modelo ${name}.`);
      return model;
    },
  };
}

/** Baixa e abre um arquivo de modelos. */
export async function loadScene(file: string, count: (bytes: number) => void, signal?: AbortSignal) {
  const response = await fetch(file, { signal });
  if (!response.ok || !response.body) throw new Error(`${file}: ${response.status}`);
  const counter = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      count(chunk.length);
      controller.enqueue(chunk);
    },
  });
  const unpacked = response.body
    .pipeThrough(counter)
    .pipeThrough(new DecompressionStream("gzip") as TransformStream<Uint8Array, Uint8Array>);
  const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await new Response(unpacked).arrayBuffer(), "");
  return scene;
}

/** As cores estão nos vértices. `color` tinge o que saiu branco do Blender. */
export function createMaterial(color: THREE.ColorRepresentation = "#ffffff") {
  const material = new THREE.MeshStandardMaterial({ color, vertexColors: true, roughness: 0.82, side: THREE.DoubleSide });
  // Contraluz suave nas bordas, para as formas saltarem do fundo.
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
      totalEmissiveRadiance += (diffuseColor.rgb * .7 + .06) * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.) * .5;`,
    );
  };
  return material;
}

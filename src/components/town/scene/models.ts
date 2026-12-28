import * as THREE from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { PlaceId } from "@/core/road/map";

/** Os modelos feitos no Blender, comprimidos com gltfpack (meshopt) e gzip, e o capítulo em que passam a ser usados. */
const FILES = [
  { file: "/town/models.bin", from: 1 },
  { file: "/town/chapter-2.bin", from: 2 },
  { file: "/town/chapters-5-6.bin", from: 5 },
];
const HALL = "/town/hall.bin";

export interface Models {
  /** O material de tudo o que veio do Blender. As cores estão nos vértices. */
  material: THREE.Material;
  /** Uma cópia do modelo, que pode ir para a cena. As formas são as mesmas do arquivo aberto. */
  copy: (name: string, material?: THREE.Material) => THREE.Object3D;
}

export async function loadModels(
  chapter: number,
  place: PlaceId,
  material: THREE.Material,
  count: (bytes: number) => void,
): Promise<Models> {
  const files = FILES.filter(({ from }) => place === "hall" && from <= chapter).map(({ file }) => file);
  if (place === "hall") {
    files.push(HALL);
    if (chapter === 4) files.push("/town/finals.bin");
  }

  const scenes = await Promise.all(files.map((file) => openScene(file, count)));
  return {
    material,
    copy(name, paint = material) {
      const model = scenes.map((scene) => scene.getObjectByName(name)).find(Boolean)?.clone();
      if (!model) throw new Error(`Os arquivos da cidade não têm o modelo ${name}.`);
      model.traverse((part) => {
        if (!(part instanceof THREE.Mesh)) return;
        part.material = paint;
        part.castShadow = part.receiveShadow = true;
      });
      return model;
    },
  };
}

/** O que já foi aberto, para não esperar de novo ao voltar de um duelo. Estas cenas só servem para copiar. */
const opened = new Map<string, Promise<THREE.Object3D>>();

/** Baixa e abre um arquivo de modelos, uma vez só por visita. */
export function openScene(file: string, count: (bytes: number) => void) {
  let scene = opened.get(file);
  if (!scene) {
    scene = loadScene(file, count);
    opened.set(file, scene);
    // Uma queda de conexão não pode impedir a próxima tentativa.
    scene.catch(() => opened.delete(file));
  }
  return scene;
}

async function loadScene(file: string, count: (bytes: number) => void) {
  const response = await fetch(file);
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

const SNOW_COVER = `#include <color_fragment>
      float open = dot(normalize(vNormal) * (gl_FrontFacing ? 1. : -1.), normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .92, 1.), smoothstep(.3, .62, open) * SNOW);`;

/** As cores estão nos vértices. Com `snow`, de 0 a 1, o que olha para cima fica branco. */
export function createMaterial({ snow = 0 } = {}) {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide });
  // Contraluz suave nas bordas, para as formas saltarem do fundo.
  material.onBeforeCompile = (shader) => {
    if (snow) shader.fragmentShader = shader.fragmentShader.replace("#include <color_fragment>", SNOW_COVER.replace("SNOW", snow.toFixed(2)));
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
      totalEmissiveRadiance += (diffuseColor.rgb * .7 + .06) * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.) * .5;`,
    );
  };
  // Sem isto, o three.js usaria o mesmo programa para todos.
  material.customProgramCacheKey = () => `snow ${snow}`;
  return material;
}

import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const FULL = 65535;
const WHITE = new THREE.Color("#ffffff");

/**
 * Junta as partes de um grupo que ainda não está em cena em uma malha só, com a cor de cada tinta já nos
 * vértices. A placa de vídeo recebe uma ordem de desenho no lugar de várias.
 */
export function mergeMeshes(
  piece: THREE.Object3D,
  material: THREE.Material,
  paintOf: (part: THREE.Mesh<THREE.BufferGeometry, THREE.Material>) => THREE.Color = () => WHITE,
) {
  piece.updateMatrixWorld();
  const parts: THREE.BufferGeometry[] = [];
  piece.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return;
    parts.push(paintedCopy(part.geometry, paintOf(part)).applyMatrix4(part.matrixWorld));
  });
  const mesh = new THREE.Mesh(mergeGeometries(parts), material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/**
 * O arquivo guarda as normais e as cores comprimidas. Aqui elas viram números comuns, para poder juntar.
 * As formas feitas no próprio código podem vir sem cor nos vértices e sem a lista de triângulos.
 */
function paintedCopy(source: THREE.BufferGeometry, paint: THREE.Color) {
  const { position, normal, color } = source.attributes;
  const colors = new Uint16Array(position.count * 4).fill(FULL);
  for (let i = 0; i < position.count; i++) {
    colors[i * 4] = (color?.getX(i) ?? 1) * paint.r * FULL;
    colors[i * 4 + 1] = (color?.getY(i) ?? 1) * paint.g * FULL;
    colors[i * 4 + 2] = (color?.getZ(i) ?? 1) * paint.b * FULL;
  }
  return new THREE.BufferGeometry()
    .setAttribute("position", plain(position))
    .setAttribute("normal", plain(normal))
    .setAttribute("color", new THREE.BufferAttribute(colors, 4, true))
    .setIndex(source.index?.clone() ?? Array.from({ length: position.count }, (_, i) => i));
}

function plain(source: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) {
  const values = new Float32Array(source.count * 3);
  for (let i = 0; i < source.count; i++) {
    values[i * 3] = source.getX(i);
    values[i * 3 + 1] = source.getY(i);
    values[i * 3 + 2] = source.getZ(i);
  }
  return new THREE.BufferAttribute(values, 3);
}

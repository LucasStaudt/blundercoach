import * as THREE from "three";

// Native MSAA keeps the ink outlines sharp even at the edges of the square.
export function createMiniature(renderer: THREE.WebGLRenderer) {
  return {
    prepare: (scene: THREE.Scene, camera: THREE.Camera) => renderer.compileAsync(scene,camera),
    render: (scene: THREE.Scene, camera: THREE.Camera) => renderer.render(scene,camera),
  };
}

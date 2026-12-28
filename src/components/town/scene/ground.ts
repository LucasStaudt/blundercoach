import * as THREE from "three";
import type { Area, TownMap } from "@/core/road/map";
import { pavedCells } from "@/core/road/world";
import { clampTo, type Random, type Time } from "./scenery";

const CORNER = 0.7;
/** De uma pedra da borda à outra. */
const STONE = 0.39;

/** O contorno do lago, com cantos arredondados. */
function pondOutline([left, top, right, bottom]: Area) {
  const [x1, z1, x2, z2] = [left - 0.5, top - 0.5, right + 0.5, bottom + 0.5];
  return new THREE.Path()
    .moveTo(x1 + CORNER, z1)
    .lineTo(x2 - CORNER, z1)
    .quadraticCurveTo(x2, z1, x2, z1 + CORNER)
    .lineTo(x2, z2 - CORNER)
    .quadraticCurveTo(x2, z2, x2 - CORNER, z2)
    .lineTo(x1 + CORNER, z2)
    .quadraticCurveTo(x1, z2, x1, z2 - CORNER)
    .lineTo(x1, z1 + CORNER)
    .quadraticCurveTo(x1, z1, x1 + CORNER, z1) as THREE.Path;
}

/** `size` é quantas casas a textura cobre antes de se repetir, espelhada. */
export function createGround(pond: Area, texture: THREE.Texture, size: number, color: string) {
  texture.wrapS = texture.wrapT = THREE.MirroredRepeatWrapping;
  texture.repeat.setScalar(1 / size);
  const corners = [[-40, -40], [70, -40], [70, 60], [-40, 60]].map(([x, z]) => new THREE.Vector2(x, z));
  const shape = new THREE.Shape(corners);
  shape.holes.push(pondOutline(pond));
  const ground = new THREE.Mesh(
    new THREE.ShapeGeometry(shape),
    new THREE.MeshStandardMaterial({ map: texture, color, roughness: 1, side: THREE.BackSide }),
  );
  ground.rotation.x = Math.PI / 2;
  ground.position.y = -0.005;
  ground.receiveShadow = true;
  return ground;
}

/** As pedras em volta do lago. */
export function createRim(pond: Area, random: Random) {
  const outline = pondOutline(pond);
  const points = outline.getSpacedPoints(Math.round(outline.getLength() / STONE));
  const stones = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.36, 0.55, 0.26),
    new THREE.MeshStandardMaterial({ roughness: 0.9 }),
    points.length - 1,
  );
  const spot = new THREE.Object3D();
  const color = new THREE.Color();
  points.slice(0, -1).forEach((point, index) => {
    const next = points[index + 1];
    spot.position.set((point.x + next.x) / 2, -0.17 + random() * 0.04, (point.y + next.y) / 2);
    spot.rotation.y = -Math.atan2(next.y - point.y, next.x - point.x);
    spot.updateMatrix();
    stones.setMatrixAt(index, spot.matrix);
    stones.setColorAt(index, color.set("#ae9672").multiplyScalar(0.82 + random() * 0.25));
  });
  stones.castShadow = stones.receiveShadow = true;
  return stones;
}

/** Com `ice`, o lago está congelado. */
export function createWater(pond: Area, time: Time, ice?: THREE.Texture) {
  const [left, top, right, bottom] = pond;
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(right - left + 1, bottom - top + 1).rotateX(-Math.PI / 2),
    ice
      ? new THREE.MeshBasicMaterial({ map: ice, color: "#d9e4f2" })
      : new THREE.ShaderMaterial({ uniforms: { t: time }, vertexShader: WATER_VERTEX, fragmentShader: WATER_FRAGMENT }),
  );
  water.position.set((left + right) / 2, -0.2, (top + bottom) / 2);
  return water;
}

export function createGrass(map: TownMap, time: Time, random: Random, density: number) {
  const paved = pavedCells(map);
  const spots: [x: number, z: number][] = [];
  for (let x = -6; x < map.width + 6; x++) {
    for (let z = -7; z < map.height + 5; z++) {
      if (paved.has([clampTo(x, map.width), clampTo(z, map.height)].join())) continue;
      const outside = x < 0 || z < 0 || x >= map.width || z >= map.height;
      const amount = outside ? density / 2 : density;
      // Com menos de um tufo por casa, só algumas têm um.
      for (let i = 0; i < Math.floor(amount) || (i < amount && random() < amount % 1); i++) spots.push([x - 0.5 + random(), z - 0.5 + random()]);
    }
  }
  // Embaralha: assim dá para desenhar só uma parte sem deixar clareiras.
  for (let i = spots.length - 1; i > 0; i--) {
    const other = Math.floor(random() * (i + 1));
    [spots[i], spots[other]] = [spots[other], spots[i]];
  }

  const grass = new THREE.InstancedMesh(createTuft(), createGrassMaterial(time), spots.length);
  const spot = new THREE.Object3D();
  const color = new THREE.Color();
  spots.forEach(([x, z], index) => {
    spot.position.set(x, 0, z);
    spot.rotation.y = random() * Math.PI * 2;
    spot.scale.setScalar(0.75 + random() * 0.6);
    spot.updateMatrix();
    grass.setMatrixAt(index, spot.matrix);
    const patch = 0.5 + 0.5 * Math.sin(x * 0.9 + Math.sin(z * 0.7) * 2);
    color.setHSL(0.24 - patch * 0.03 + random() * 0.02, 0.4, 0.175 + random() * 0.028 + patch * 0.025);
    grass.setColorAt(index, color);
  });
  grass.receiveShadow = true;
  grass.frustumCulled = false;
  return grass;
}

/** Um tufo de seis folhas, cada uma com um triângulo. */
function createTuft() {
  const positions: number[] = [];
  const colors: number[] = [];
  const normals: number[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = i * 1.05 + 0.3;
    const radius = 0.02 + (i % 3) * 0.035;
    const height = 0.13 + (i % 4) * 0.028;
    const [x, z] = [Math.cos(angle) * radius * 1.6, Math.sin(angle) * radius * 1.6];
    const [sideX, sideZ] = [Math.cos(angle + 1.2) * 0.011, Math.sin(angle + 1.2) * 0.011];
    positions.push(x - sideX, 0, z - sideZ, x + sideX, 0, z + sideZ);
    positions.push(x + Math.cos(angle) * 0.055, height, z + Math.sin(angle) * 0.055);
    colors.push(0.55, 0.66, 0.5, 0.55, 0.66, 0.5, 1.05, 1.04, 0.85);
    for (let corner = 0; corner < 3; corner++) normals.push(-0.15, 1, 0.25);
  }
  const tuft = new THREE.BufferGeometry();
  tuft.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  tuft.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  tuft.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  return tuft;
}

function createGrassMaterial(time: Time) {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.t = time;
    shader.vertexShader = `uniform float t;\n${shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      vec2 g=instanceMatrix[3].xz; transformed.xz+=vec2(.05,.02)*sin(t*1.7+g.x*.7+g.y*.45)*smoothstep(0.,.2,position.y);`,
    )}`;
    // A folha é iluminada igual dos dois lados.
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <normal_fragment_begin>",
      "vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;",
    );
  };
  return material;
}

const WATER_VERTEX =
  "varying vec2 p; void main(){ vec4 w=modelMatrix*vec4(position,1.); p=w.xz; gl_Position=projectionMatrix*viewMatrix*w; }";

/** Células de luz que se mexem devagar, como reflexo em uma piscina de maquete. */
const WATER_FRAGMENT = `varying vec2 p; uniform float t;
  vec2 h(vec2 c){ return fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5); }
  float cell(vec2 q){ vec2 i=floor(q),f=fract(q); float a=9.,b=9.;
    for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ vec2 g=vec2(x,y),o=.5+.42*sin(t*.9+6.28*h(i+g)); float d=length(g+o-f); if(d<a){b=a;a=d;}else b=min(b,d);}
    return b-a; }
  void main(){ vec2 q=p*vec2(2.75,4.65)+.21*sin(p.yx*4.+t*.6); float l=1.-smoothstep(.02,.13,cell(q)); float m=1.-smoothstep(.0,.3,cell(q*.55+3.));
    vec3 c=mix(vec3(.014,.054,.051),vec3(.06,.23,.21),m*.58+.12); c+=l*vec3(.058,.072,.067); gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

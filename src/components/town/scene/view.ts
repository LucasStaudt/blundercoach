import * as THREE from "three";
import type { Cell, TownMap } from "@/core/road/map";
import { talkAngle } from "@/core/road/world";

const { clamp } = THREE.MathUtils;
const TALK_ZOOM = 0.64;
/** Quanto a câmera pode girar numa conversa, para um não tapar o outro. */
const TALK_TURN = 0.7;

export type View = ReturnType<typeof createView>;

/** A câmera que segue quem joga e se aproxima nas conversas. */
export function createView(map: TownMap) {
  const camera = new THREE.PerspectiveCamera(19, 1, 1, 110);
  const look = new THREE.Vector3();
  const focus = new THREE.Vector3();
  /** O tamanho da cena, guardado porque perguntar ao navegador a cada quadro custa caro. */
  let size = { width: 1, height: 1 };
  let distance = 17;
  let zoom = 1;
  let turn = 0;
  let lead = 0;
  /** Do píer, a câmera olha para o mar, onde estão o farol e os barcos. */
  const sea = map.land === "harbor" && !map.indoor;

  /** Mira em quem anda, sem mostrar o vazio depois das bordas. */
  function aim({ x, z }: THREE.Vector3) {
    // Leave room for the widest cape and the lag while the camera follows a moving hero.
    const halfWidth = distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
    const margin = clamp(halfWidth - 1.7, 0, 4);
    focus.set(clamp(x, margin, map.width - 1 - margin), 0, clamp(sea && z < 3 ? z * 1.9 - 2.7 : z, sea ? -2.7 : 2, map.height - (map.indoor ? 3 : 2)) - lead);
  }

  /** Mira entre os dois. Um pouco para a frente, porque a fala cobre a parte de baixo da cena. */
  function aimBetween([x, z]: Cell, [toX, toZ]: Cell) {
    focus.set((x + toX) / 2 + Math.sin(turn) * 0.9, 0, (z + toZ) / 2 + Math.cos(turn) * 0.9);
  }

  return {
    camera,
    look,
    size: () => size,
    resize(width: number, height: number) {
      size = { width, height };
      camera.aspect = width / height;
      const plaza = map.plazaTables;
      distance = plaza ? (width < height ? 35 : 30) : width < height ? 30 : 25;
      // No celular, os cartões cobrem o alto da cena: quem anda fica mais embaixo.
      lead = plaza ? 1.6 : width < 640 ? 1.3 : 0;
      camera.updateProjectionMatrix();
    },
    /** Começa já em quem joga, sem viajar até lá. */
    jumpTo(walker: THREE.Vector3) {
      aim(walker);
      look.copy(focus);
    },
    /** Segue quem joga. `talk` diz onde os dois estão numa conversa. */
    follow(walker: THREE.Vector3, talk: { here: Cell; there: Cell } | null, dt: number) {
      if (talk) aimBetween(talk.here, talk.there);
      else aim(walker);
      look.lerp(focus, 1 - Math.exp(-dt * 6));
      zoom += ((talk ? TALK_ZOOM : 1) - zoom) * Math.min(1, dt * 4);
      turn += ((talk ? talkAngle(talk.here, talk.there, TALK_TURN) : 0) - turn) * Math.min(1, dt * 4);
      const back = distance * zoom * 0.77;
      camera.position.set(look.x + Math.sin(turn) * back, distance * zoom * 0.65, look.z + Math.cos(turn) * back);
      camera.lookAt(look.x, 0.3, look.z);
      camera.updateMatrixWorld();
    },
    /** Onde um ponto da cidade aparece, em pixels. */
    onScreen([x, z]: Cell, height: number) {
      const point = new THREE.Vector3(x, height, z).project(camera);
      return { x: ((point.x + 1) / 2) * size.width, y: ((1 - point.y) / 2) * size.height };
    },
    /** A casa que está debaixo de um ponto da tela. */
    cellAt(x: number, y: number): Cell | null {
      const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2((x / size.width) * 2 - 1, 1 - (y / size.height) * 2), camera);
      const ground = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
      return ground && [Math.round(ground.x), Math.round(ground.z)];
    },
  };
}

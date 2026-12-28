import { sameCell } from "@/core/road/world";
import type { Cell } from "@/core/road/map";
import type { Figure } from "./adventurer";

/** Casas por segundo: ele chega sempre com um pouco mais de pressa que a pessoa. */
const PACE = 7;
/** De onde ele vem, fora da cena. Até correr, ninguém o vê. */
const FAR: Cell = [16, 17];

/**
 * O Victor na cadeira do último duelo: chega correndo, guarda o lugar e levanta quando a pessoa vem.
 * `late` quer dizer que a cadeira ainda está vazia.
 */
export function createKeeper({ root, pose }: Figure, chair: Cell, late: boolean, calm: boolean) {
  let goal = late ? FAR : chair;
  let phase = 0;
  root.position.set(goal[0], root.position.y, goal[1]);
  root.visible = !late;
  return {
    isAt: (cell: Cell) => sameCell(goal, cell),
    goTo(cell: Cell) {
      goal = cell;
      root.visible = true;
      if (calm) root.position.set(cell[0], root.position.y, cell[1]);
    },
    /** Dá um passo. Parado, devolve falso, e a pose fica com quem chamou. */
    walk(dt: number, clock: number) {
      const [dx, dz] = [goal[0] - root.position.x, goal[1] - root.position.z];
      const left = Math.hypot(dx, dz);
      if (left < 0.01) return false;
      const stride = Math.min(left, dt * PACE);
      root.position.x += (dx / left) * stride;
      root.position.z += (dz / left) * stride;
      phase = (phase + Math.PI * stride) % (2 * Math.PI);
      pose(Math.atan2(dx, dz), phase, true, clock);
      return true;
    },
  };
}

/** Para onde ele vai quando devolve a cadeira. */
export const ASIDE: readonly Cell[] = [[12, 9], [12, 11], [12, 10], [11, 9]];

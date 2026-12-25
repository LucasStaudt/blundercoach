import type { Cell } from "@/core/road/map";

const DIRECTIONS: Record<string, Cell> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  w: [0, -1],
  s: [0, 1],
  a: [-1, 0],
  d: [1, 0],
};
/** Com uma tecla só, espera um instante: a segunda pode estar a caminho, para andar na diagonal. */
const SECOND_KEY_WAIT = 0.05;

interface Handlers {
  onTalk: () => void;
  /** A pessoa começou a andar pelo teclado, então o caminho do clique não vale mais. */
  onWalk: () => void;
}

/** As teclas só valem com o foco na cidade, para as setas rolarem a página no resto do site. */
export function listenToKeys(element: HTMLElement, { onTalk, onWalk }: Handlers) {
  const held: string[] = [];
  let waited = 0;
  const nameOf = (event: KeyboardEvent) => (event.key.length === 1 ? event.key.toLowerCase() : event.key);

  function press(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = nameOf(event);
    if (DIRECTIONS[key]) {
      event.preventDefault();
      if (!held.includes(key)) held.unshift(key);
      onWalk();
    } else if (["Enter", " ", "e"].includes(key)) {
      event.preventDefault();
      if (!event.repeat) onTalk();
    }
  }
  function release(event: KeyboardEvent) {
    const index = held.indexOf(nameOf(event));
    if (index >= 0) held.splice(index, 1);
  }
  const letGo = () => void (held.length = 0);

  element.addEventListener("keydown", press);
  window.addEventListener("keyup", release);
  element.addEventListener("blur", letGo);
  return {
    /** Para onde as teclas mandam andar agora, ou null. */
    direction(dt: number): Cell | null {
      const dx = DIRECTIONS[held.find((key) => DIRECTIONS[key][0]) ?? ""]?.[0] ?? 0;
      const dz = DIRECTIONS[held.find((key) => DIRECTIONS[key][1]) ?? ""]?.[1] ?? 0;
      waited = dx || dz ? waited + dt : 0;
      if (!dx && !dz) return null;
      return (dx && dz) || waited > SECOND_KEY_WAIT ? [dx, dz] : [0, 0];
    },
    dispose() {
      element.removeEventListener("keydown", press);
      window.removeEventListener("keyup", release);
      element.removeEventListener("blur", letGo);
    },
  };
}

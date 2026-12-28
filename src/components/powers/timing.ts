import type { PlayedElementMove } from "@/core/elements/elements";

/** Quanto tempo o lance fica na tela antes de o tabuleiro se mexer. */
export const MOVE_MS = 550;
/** Quanto dura o que o tabuleiro faz. */
const BOARD_MS = 650;

/** Quanto tempo leva para mostrar tudo o que um lance causou. */
export function showTime(move?: PlayedElementMove) {
  if (!move) return 0;
  return (move.element ? 350 : 0) + (move.after.length > 0 ? MOVE_MS + BOARD_MS : 0);
}

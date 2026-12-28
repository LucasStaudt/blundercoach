import type { PlayedElementMove } from "@/core/elements/elements";

/** Quanto tempo o poder do adversário fica na tela antes do lance dele. */
export const CAST_MS = 1000;
/** Quanto tempo o lance fica na tela antes de o tabuleiro se mexer. */
export const MOVE_MS = 550;
/** Quanto dura o que o tabuleiro faz. */
const BOARD_MS = 650;

/** Quanto tempo leva para mostrar tudo o que um lance de quem joga causou. */
export const showTime = (move?: PlayedElementMove) => (move && move.after.length > 0 ? MOVE_MS + BOARD_MS : 0);

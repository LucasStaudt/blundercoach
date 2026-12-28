import type { Sight } from "../engine/sight";
import type { Elements, ElementMove } from "./elements";
import { elementGameFrom } from "./game";
import type { Scene } from "./map";
import { bestElementMove, chooseElementMove } from "./search";

/** O adversário pensa aqui, fora da página, para o tabuleiro não travar. */
export interface ThinkRequest {
  id: number;
  elements: Elements;
  scene: Scene;
  seed: number | null;
  moves: readonly ElementMove[];
  /** O jeito de jogar do adversário, ou null para uma dica. */
  sight: Sight | null;
}

export type ThinkReply = { id: number; move: ElementMove } | { id: number; failed: true };

/** Quanto o adversário pode pensar em um lance. */
const TIME_MS = 1200;
const HINT_DEPTH = 6;

self.onmessage = ({ data }: MessageEvent<ThinkRequest>) => {
  const { id, elements, scene, seed, moves, sight } = data;
  let reply: ThinkReply;
  try {
    const game = elementGameFrom(moves, elements, scene, seed)!;
    reply = { id, move: sight ? chooseElementMove(game, sight, TIME_MS) : bestElementMove(game, HINT_DEPTH, TIME_MS) };
  } catch {
    reply = { id, failed: true };
  }
  self.postMessage(reply);
};

import { createStore } from "@/components/play/savedMatch";
import type { Color } from "@/core/chess/game";
import { ELEMENTS, type ElementMove, type Elements } from "@/core/elements/elements";
import { elementGameFrom, type ElementGame } from "@/core/elements/game";
import { SCENES, type Scene } from "@/core/elements/map";
import { LEVELS, type Level } from "@/core/engine/levels";

/** Uma partida do modo Powers pela metade. */
export interface SavedPowers {
  level: Level;
  player: Color;
  game: ElementGame;
  helped: boolean;
}

export const powersMatch = createStore<SavedPowers>("blundercoach.casts", write, parse);

function write({ level, player, game, helped }: SavedPowers) {
  const { elements, scene, seed } = game;
  const moves = game.moves.map(({ from, to, promotion, cast }) => ({ from, to, promotion, cast }));
  return { level: level.id, player, elements, scene, seed, moves, helped };
}

/** Joga de novo cada lance salvo, para nunca abrir uma posição impossível. */
function parse(text: string | null): SavedPowers | null {
  // Estas chaves guardavam partidas com outras regras, que não têm como continuar.
  for (const old of ["powers", "elements", "armies"]) localStorage.removeItem(`blundercoach.${old}`);
  const saved = JSON.parse(text ?? "null") as {
    level: string;
    player: Color;
    elements: Elements;
    scene: Scene;
    seed: number;
    moves: ElementMove[];
    helped: boolean;
  } | null;
  const level = LEVELS.find(({ id }) => id === saved?.level);
  if (!saved || !level || !["white", "black"].includes(saved.player) || !Number.isInteger(saved.seed)) return null;
  const { white, black } = saved.elements;
  if (!ELEMENTS.includes(white) || !ELEMENTS.includes(black) || !SCENES.includes(saved.scene)) return null;
  const game = elementGameFrom(saved.moves, { white, black }, saved.scene, saved.seed);
  return game && { level, player: saved.player, game, helped: Boolean(saved.helped) };
}

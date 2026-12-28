import { gameFrom, type Game, type MoveInput } from "@/core/chess/game";
import { LEVELS, type Level, type LevelId } from "@/core/engine/levels";
import type { FamousId } from "@/core/tactics/famous";

/** Uma posição famosa que ficou pela metade, só neste navegador. */
export interface SavedFamous {
  level: Level;
  game: Game;
  helped: boolean;
}

const KEY = "blundercoach.famous";
type Stored = Partial<Record<FamousId, { level: LevelId; moves: readonly MoveInput[]; helped: boolean }>>;

function readAll(): Stored {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") ?? {};
  } catch {
    return {};
  }
}

/** Joga de novo cada lance salvo, para nunca abrir uma posição impossível. */
export function readFamous(id: FamousId, start: string): SavedFamous | null {
  try {
    const saved = readAll()[id];
    const level = LEVELS.find((one) => one.id === saved?.level);
    const game = saved && gameFrom(saved.moves, start);
    return level && game && game.moves.length > 0 ? { level, game, helped: Boolean(saved.helped) } : null;
  } catch {
    return null;
  }
}

export function saveFamous(id: FamousId, saved: SavedFamous | null) {
  try {
    const all = readAll();
    if (saved) all[id] = { level: saved.level.id, moves: saved.game.moves, helped: saved.helped };
    else delete all[id];
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Sem armazenamento, a partida só não continua depois de recarregar.
  }
}

export function forgetFamous() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Sem armazenamento não há o que apagar.
  }
}

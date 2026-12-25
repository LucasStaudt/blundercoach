import { DUELS, type DuelId } from "@/core/chess/duel";
import { gameFrom, type Game, type MoveInput } from "@/core/chess/game";

/** O que um duelo lembra só neste navegador, para sobreviver a uma página recarregada. */
export interface SavedDuel {
  /** Quantas vezes seguidas a pessoa perdeu. O rival pega mais leve a cada uma. */
  losses: number;
  /** A partida que ficou pela metade. */
  game: Game | null;
}

const KEY = "blundercoach.duels";
const NOTHING: SavedDuel = { losses: 0, game: null };

type Stored = Partial<Record<DuelId, { losses: number; moves: readonly MoveInput[] }>>;

function readAll(): Stored {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") ?? {};
  } catch {
    return {};
  }
}

export function readDuel(id: DuelId): SavedDuel {
  const saved = readAll()[id];
  if (!saved) return NOTHING;
  try {
    const game = saved.moves.length > 0 ? gameFrom(saved.moves, DUELS[id].start) : null;
    return { losses: Number.isInteger(saved.losses) ? saved.losses : 0, game };
  } catch {
    return NOTHING;
  }
}

export function saveDuel(id: DuelId, { losses, game }: SavedDuel) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readAll(), [id]: { losses, moves: game?.moves ?? [] } }));
  } catch {
    // Sem armazenamento, o duelo só não continua depois de recarregar.
  }
}

export function forgetDuels() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Sem armazenamento não há o que apagar.
  }
}

import { runSuffix } from "../town/place";
import type { Difficulty } from "@/core/road/road";
import { POSITIONS } from "@/core/road/positions";
import { FINALS } from "@/core/road/titleMatches";
import { DUELS, type DuelId } from "@/core/chess/duel";
import { gameFrom, type Game, type MoveInput } from "@/core/chess/game";

/** O que um duelo lembra só neste navegador, para sobreviver a uma página recarregada. */
export interface SavedDuel {
  advanced?: boolean;
  final?: boolean;
  /** Quantas vezes seguidas a pessoa perdeu. O rival pega mais leve a cada uma. */
  losses: number;
  /** A partida que ficou pela metade. */
  game: Game | null;
}

const KEY = "blundercoach.duels";
const NOTHING: SavedDuel = { losses: 0, game: null };

type Stored = Partial<Record<string, { advanced?: boolean; losses: number; moves: readonly MoveInput[]; final?: boolean }>>;

function readAll(): Stored {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") ?? {};
  } catch {
    return {};
  }
}

const slot = (id: DuelId, mode: Difficulty) => (mode === "medium" ? id : mode + "." + id) + runSuffix(mode);

export function readDuel(id: DuelId, mode: Difficulty = "medium"): SavedDuel {
  const saved = readAll()[slot(id,mode)];
  if (!saved) return NOTHING;
  try {
    const final = saved.final === true && FINALS[id];
    // Old unfinished saves always began on the original board.
    const advanced = saved.advanced ?? (saved.moves.length ? false : undefined);
    const start = final ? final.start : (advanced && POSITIONS[id]?.fen) || DUELS[id].start;
    const game = saved.moves.length > 0 ? gameFrom(saved.moves,start) : null;
    return { advanced, losses: Number.isInteger(saved.losses) ? saved.losses : 0, game, ...(final && {final:true}) };
  } catch {
    return NOTHING;
  }
}

export function saveDuel(id: DuelId, { losses, game, final, advanced }: SavedDuel, mode: Difficulty = "medium") {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readAll(), [slot(id,mode)]: { losses, moves: game?.moves ?? [], final, advanced } }));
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

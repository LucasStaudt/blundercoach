import { DEFAULT_POSITION } from "chess.js";
import { runSuffix } from "../town/place";
import type { Difficulty } from "@/core/road/road";
import { POSITIONS } from "@/core/road/positions";
import { trial, type Stage } from "@/core/road/titleMatches";
import { DUELS, type DuelId } from "@/core/chess/duel";
import { gameFrom, type Game, type MoveInput } from "@/core/chess/game";

/** O que um duelo lembra só neste navegador, para sobreviver a uma página recarregada. */
export interface SavedDuel {
  open?: boolean;
  stage?: Stage;
  advanced?: boolean;
  final?: boolean;
  /** Quantas vezes seguidas a pessoa perdeu. O rival pega mais leve a cada uma. */
  losses: number;
  /** A partida que ficou pela metade. */
  game: Game | null;
}

const KEY = "blundercoach.duels";
const NOTHING: SavedDuel = { losses: 0, game: null };

type Stored = Partial<Record<string, { open?: boolean; stage?: Stage; advanced?: boolean; losses: number; moves: readonly MoveInput[]; final?: boolean }>>;

function readAll(): Stored {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") ?? {};
  } catch {
    return {};
  }
}

const slot = (id: DuelId, mode: Difficulty, open = false) => (open ? "open." : "") + (mode === "medium" ? id : mode + "." + id) + runSuffix(mode);

export function readDuel(id: DuelId, mode: Difficulty = "medium", open = false): SavedDuel {
  const saved = readAll()[slot(id,mode,open)];
  if (!saved || !!saved.open !== open) return NOTHING;
  try {
    const candidate = saved.final ? 3 : saved.stage ?? 0;
    const test = trial(id,candidate);
    const stage = test ? candidate : 0;
    // Old unfinished saves always began on the original board.
    const advanced = saved.advanced ?? (saved.moves.length ? false : undefined);
    const start = test ? test.start : open ? DEFAULT_POSITION : (advanced && POSITIONS[id]?.fen) || DUELS[id].start;
    const game = saved.moves.length > 0 ? gameFrom(saved.moves,start) : null;
    return { advanced, losses: Number.isInteger(saved.losses) ? saved.losses : 0, game, ...(stage && {stage}), ...(stage===3 && {final:true}) };
  } catch {
    return NOTHING;
  }
}

export function saveDuel(id: DuelId, { losses, game, final, advanced, stage, open }: SavedDuel, mode: Difficulty = "medium") {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readAll(), [slot(id,mode,open)]: { open, losses, moves: game?.moves ?? [], final, advanced, stage } }));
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

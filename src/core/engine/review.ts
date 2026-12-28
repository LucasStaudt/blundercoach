import type { Color, Game } from "@/core/chess/game";
import { findLessons, type Reading } from "@/core/coach/analysis";
import { Stockfish } from "./stockfish";

/** Confere a partida inteira de um dos lados. */
export async function reviewGame(game: Game, player: Color, onScored?: Parameters<typeof findLessons>[4]): Promise<Reading> {
  // Usa o seu próprio Stockfish, para não atrasar a partida seguinte.
  const engine = Stockfish.start();
  try {
    return await findLessons(engine, game, player, undefined, onScored);
  } finally {
    engine.dispose();
  }
}

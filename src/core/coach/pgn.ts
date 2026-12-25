import { Chess, DEFAULT_POSITION } from "chess.js";
import type { Game } from "../chess/game";

export interface ImportedGame {
  game: Game;
  white: string;
  black: string;
}

/** Lê uma partida em PGN, ou devolve null se o texto não for uma. */
export function readPgn(text: string): ImportedGame | null {
  const chess = new Chess();
  try {
    chess.loadPgn(text.trim());
  } catch {
    return null;
  }
  const moves = chess.history({ verbose: true });
  if (moves.length < 2) return null;
  const headers = chess.getHeaders();
  const name = (value: string | undefined | null, fallback: string) => (value && value !== "?" ? value : fallback);
  return {
    game: {
      start: moves[0].before ?? DEFAULT_POSITION,
      moves: moves.map(({ from, to, promotion, san }) => ({
        from,
        to,
        ...(promotion && { promotion: promotion as "q" | "r" | "b" | "n" }),
        notation: san,
      })),
      fen: chess.fen(),
    },
    white: name(headers.White, "White"),
    black: name(headers.Black, "Black"),
  };
}

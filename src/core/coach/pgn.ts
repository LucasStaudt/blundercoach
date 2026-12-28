import { Chess, DEFAULT_POSITION } from "chess.js";
import type { Color, Game } from "../chess/game";

export interface ImportedGame {
  game: Game;
  white: string;
  black: string;
  /** Quem venceu, ou null quando o PGN não diz ou a partida não terminou. */
  result: Color | "draw" | null;
}

/** Uma partida de verdade fica bem abaixo destes limites, mesmo com comentários. */
const LONGEST_PGN = 100_000;
const MOST_MOVES = 600;
const LONGEST_NAME = 40;

/** Lê uma partida em PGN, ou devolve null se o texto não for uma. */
export function readPgn(text: string): ImportedGame | null {
  if (text.length > LONGEST_PGN) return null;
  const chess = new Chess();
  try {
    chess.loadPgn(text.trim());
  } catch {
    return null;
  }
  const moves = chess.history({ verbose: true });
  if (moves.length < 2 || moves.length > MOST_MOVES) return null;
  const headers = chess.getHeaders();
  const name = (value: string | undefined | null, fallback: string) =>     value && value !== "?" ? value.slice(0, LONGEST_NAME) : fallback;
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
    result: ({ "1-0": "white", "0-1": "black", "1/2-1/2": "draw" } as const)[headers.Result ?? ""] ?? null,
  };
}

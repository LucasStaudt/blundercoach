import { positionsOf, resultOf, type Color, type Game } from "../chess/game";
import type { Stockfish } from "./stockfish";

export interface ScoredPosition {
  fen: string;
  /** Nota do lado de quem se avalia, também na vez do adversário. */
  score: number;
  /** A melhor continuação, vazia no fim da partida. */
  line: readonly string[];
}

const WON = 100_000;

/** Dá nota a cada posição da partida, sempre do lado da mesma pessoa. */
export async function scorePositions(
  engine: Stockfish,
  game: Game,
  player: Color,
  depth: number,
  onProgress?: (done: number, total: number) => void,
): Promise<ScoredPosition[]> {
  const positions = positionsOf(game);
  const result = resultOf(game);
  const scored: ScoredPosition[] = [];
  for (const [index, fen] of positions.entries()) {
    if (index === positions.length - 1 && result.kind !== "playing") {
      const won = result.kind === "checkmate" && result.winner === player;
      scored.push({ fen, score: result.kind === "checkmate" ? (won ? WON : -WON) : 0, line: [] });
    } else {
      const { scores, line } = await engine.best(fen, depth);
      const sign = fen.split(" ")[1] === player[0] ? 1 : -1;
      scored.push({ fen, score: sign * (scores.at(-1) ?? 0), line });
    }
    onProgress?.(index + 1, positions.length);
  }
  return scored;
}

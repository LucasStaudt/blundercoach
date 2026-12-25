import { positionsOf, type Color, type Game } from "@/core/chess/game";
import { countSeriousMistakes } from "@/core/progress/marks";
import { scorePositions } from "./scoring";
import { Stockfish } from "./stockfish";

const REVIEW_DEPTH = 12;

/** Confere a partida inteira e devolve quantos erros graves essa pessoa cometeu. */
export async function reviewGame(game: Game, player: Color): Promise<number> {
  // Usa o seu próprio Stockfish, para não atrasar a partida seguinte.
  const engine = Stockfish.start();
  try {
    const scored = await scorePositions(engine, game, player, REVIEW_DEPTH);
    const movesFirst = positionsOf(game)[0].split(" ")[1] === player[0];
    return countSeriousMistakes(
      scored.map(({ score }) => score),
      movesFirst,
    );
  } finally {
    engine.dispose();
  }
}

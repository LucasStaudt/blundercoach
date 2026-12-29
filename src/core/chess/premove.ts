import { Chess, type Square } from "chess.js";
import { playMove, type Color, type Game, type MoveInput } from "./game";

type Step = readonly [file: number, rank: number];

const DIAGONALS: Step[] = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const LINES: Step[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const JUMPS: Step[] = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];

// Only the board preview changes. The engine and clock always use the real game.
export function previewPremoves(game: Game, player: Color, queue: readonly MoveInput[]): string {
  if (!queue.length) return game.fen;
  const board = new Chess(game.fen);
  const color = player === "white" ? "w" : "b";
  for (const move of queue) {
    const from = move.from as Square, to = move.to as Square;
    const piece = board.get(from);
    if (piece?.color !== color || board.get(to)?.type === "k") break;
    board.remove(from);
    const rank = from[1];
    if (piece.type === "k" && from === "e" + rank && (to === "g" + rank || to === "c" + rank)) {
      const short = to[0] === "g";
      const corner = ((short ? "h" : "a") + rank) as Square;
      const rook = board.get(corner);
      if (rook?.type === "r" && rook.color === color) {
        board.remove(corner);
        board.put(rook, ((short ? "f" : "d") + rank) as Square);
      }
    }
    board.put({ color, type: piece.type === "p" && /[18]$/.test(to) ? "q" : piece.type }, to);
  }
  return board.fen();
}

/**
 * Lances que dá para deixar marcados enquanto o adversário pensa. Vale o jeito de
 * cada peça andar, sem olhar quem está no caminho, porque a posição ainda vai mudar.
 */
export function premoveOptions(game: Game, player: Color): MoveInput[] {
  const color = player === "white" ? "w" : "b";
  const chess = new Chess(game.fen);
  return chess
    .board()
    .flat()
    .filter((piece) => piece?.color === color)
    .flatMap((piece) => {
      const { square: from, type } = piece!;
      const file = from.charCodeAt(0) - 97;
      const rank = Number(from[1]);
      const reach = (steps: readonly Step[], limit = 7) =>
        steps.flatMap(([df, dr]) =>
          Array.from({ length: limit }, (_, index) =>
            squareAt(file + df * (index + 1), rank + dr * (index + 1)),
          ),
        );
      const targets = {
        n: () => reach(JUMPS, 1),
        b: () => reach(DIAGONALS),
        r: () => reach(LINES),
        q: () => reach([...DIAGONALS, ...LINES]),
        k: () => {
          const rights = chess.getCastlingRights(color);
          return [
            ...reach([...DIAGONALS, ...LINES], 1),
            rights.k ? `g${rank}` : null,
            rights.q ? `c${rank}` : null,
          ];
        },
        p: () => {
          const forward = color === "w" ? 1 : -1;
          const home = color === "w" ? 2 : 7;
          return [
            ...reach([[-1, forward], [0, forward], [1, forward]], 1),
            rank === home ? squareAt(file, rank + forward * 2) : null,
          ];
        },
      }[type]();
      return targets.filter((to) => to !== null).map((to) => ({ from, to }));
    });
}

/** Joga o lance marcado, ou devolve null se ele não valer mais. O peão que chega ao fim vira Dama. */
export function playPremove(game: Game, { from, to }: MoveInput): Game | null {
  return playMove(game, { from, to }) ?? playMove(game, { from, to, promotion: "q" });
}

function squareAt(file: number, rank: number) {
  return file >= 0 && file < 8 && rank >= 1 && rank <= 8 ? `${"abcdefgh"[file]}${rank}` : null;
}

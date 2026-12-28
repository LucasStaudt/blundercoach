/**
 * O que chama a atenção de uma pessoa em um lance, antes de calcular. São só contas sobre o
 * tabuleiro: quem decide quanto cada coisa pesa são os números medidos em partidas de gente.
 */
export interface Instinct {
  /** Valor do que o lance captura, em peões. */
  capture: number;
  /** Toma de volta na casa onde o adversário acabou de jogar. */
  recapture: number;
  /** Material que fica para o adversário tomar, contando só as trocas naquela casa. */
  exposed: number;
  /** Tira do perigo uma peça que podia ser tomada. */
  rescue: number;
  check: number;
  castle: number;
  /** Tira um cavalo ou bispo da casa inicial. */
  develop: number;
  pawn: number;
  king: number;
  /** A dama ou a torre saem antes de as peças menores saírem. */
  earlyHeavy: number;
  /** Anda para trás. */
  retreat: number;
  /** Chega mais perto do centro. */
  center: number;
  /** Quantas casas a peça anda além da primeira. */
  distance: number;
}

export const INSTINCTS: readonly (keyof Instinct)[] = [
  "capture", "recapture", "exposed", "rescue", "check", "castle", "develop",
  "pawn", "king", "earlyHeavy", "retreat", "center", "distance",
];

/** 64 casas, de a8 até h1. Maiúsculas são brancas, como no FEN. */
type Board = string[];

const VALUES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const KNIGHT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const STRAIGHT = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DIAGONAL = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const MINOR_HOMES = { white: ["b1", "g1", "c1", "f1"], black: ["b8", "g8", "c8", "f8"] };

const at = (square: string) => square.charCodeAt(0) - 97 + (56 - square.charCodeAt(1)) * 8;
const isWhite = (piece: string) => piece < "a";
const valueOf = (piece: string) => VALUES[piece.toLowerCase()] ?? 0;
const inside = (file: number, rank: number) => file >= 0 && file < 8 && rank >= 0 && rank < 8;
const fromCenter = (square: number) => Math.max(Math.abs((square % 8) - 3.5), Math.abs((square >> 3) - 3.5));

function readBoard(fen: string): Board {
  return [...fen.split(" ")[0].replaceAll("/", "").replace(/\d/g, (count) => ".".repeat(Number(count)))];
}

/** De onde sai a peça mais barata de um lado que toma nesta casa, ou -1. */
function cheapestAttacker(board: Board, square: number, white: boolean): number {
  const file = square % 8;
  const rank = square >> 3;
  const mine = (piece: string) => (white ? piece : piece.toLowerCase());
  const pawnRank = rank + (white ? 1 : -1);
  for (const side of [-1, 1]) {
    const from = pawnRank * 8 + file + side;
    if (inside(file + side, pawnRank) && board[from] === mine("P")) return from;
  }
  for (const [x, y] of KNIGHT) {
    const from = (rank + y) * 8 + file + x;
    if (inside(file + x, rank + y) && board[from] === mine("N")) return from;
  }
  const seen: Record<string, number> = {};
  for (const [lines, slider] of [[DIAGONAL, "B"], [STRAIGHT, "R"]] as const) {
    for (const [x, y] of lines) {
      for (let step = 1; inside(file + x * step, rank + y * step); step++) {
        const from = (rank + y * step) * 8 + file + x * step;
        const piece = board[from];
        if (piece === ".") continue;
        if (piece === mine(slider)) seen[slider] = from;
        else if (piece === mine("Q")) seen.Q = from;
        else if (piece === mine("K") && step === 1) seen.K = from;
        break;
      }
    }
  }
  return seen.B ?? seen.R ?? seen.Q ?? seen.K ?? -1;
}

/** Quanto um lado ganha se começar a tomar nesta casa e os dois pararem quando quiserem. */
function gainOn(board: Board, square: number, white: boolean): number {
  const from = cheapestAttacker(board, square, white);
  if (from < 0) return 0;
  const prize = valueOf(board[square]);
  const next = [...board];
  next[square] = board[from];
  next[from] = ".";
  return Math.max(0, prize - gainOn(next, square, !white));
}

/** O maior ganho que o adversário tem à mão. */
function mostExposed(board: Board, white: boolean) {
  let most = 0;
  board.forEach((piece, square) => {
    if (piece === "." || piece.toLowerCase() === "k" || isWhite(piece) !== white) return;
    if (valueOf(piece) > most) most = Math.max(most, gainOn(board, square, !white));
  });
  return most;
}

/** O que cada lance tem de natural. `last` é a casa onde o adversário acabou de chegar. */
export function readInstincts(fen: string, moves: readonly string[], last?: string): Instinct[] {
  const board = readBoard(fen);
  const white = fen.split(" ")[1] === "w";
  const homes = MINOR_HOMES[white ? "white" : "black"].filter((home) => {
    const piece = board[at(home)];
    return piece !== "." && isWhite(piece) === white && "nb".includes(piece.toLowerCase());
  });
  const king = board.indexOf(white ? "k" : "K");
  return moves.map((move) => {
    const from = at(move.slice(0, 2));
    const to = at(move.slice(2, 4));
    const piece = board[from];
    const kind = piece.toLowerCase();
    const after = [...board];
    after[to] = move[4] ? (white ? move[4].toUpperCase() : move[4]) : piece;
    after[from] = ".";
    const files = Math.abs((to % 8) - (from % 8));
    const ranks = (to >> 3) - (from >> 3);
    const castle = kind === "k" && files === 2 && ranks === 0 && move.startsWith(white ? "e1" : "e8");
    if (castle) {
      const [corner, landing] = to > from ? [to + 1, to - 1] : [to - 2, to + 1];
      after[landing] = after[corner];
      after[corner] = ".";
    }
    const enPassant = kind === "p" && files === 1 && board[to] === ".";
    if (enPassant) after[(from >> 3) * 8 + (to % 8)] = ".";
    const captured = enPassant ? 1 : valueOf(board[to]);
    return {
      capture: captured,
      recapture: captured > 0 && move.slice(2, 4) === last ? 1 : 0,
      exposed: mostExposed(after, white),
      rescue: kind !== "p" && kind !== "k" && gainOn(board, from, !white) > 0 && gainOn(after, to, !white) === 0 ? 1 : 0,
      check: cheapestAttacker(after, king, white) >= 0 ? 1 : 0,
      castle: castle ? 1 : 0,
      develop: homes.includes(move.slice(0, 2)) ? 1 : 0,
      pawn: kind === "p" ? 1 : 0,
      king: kind === "k" && !castle ? 1 : 0,
      earlyHeavy: "qr".includes(kind) && homes.length >= 2 ? 1 : 0,
      retreat: kind !== "p" && (white ? ranks > 0 : ranks < 0) ? 1 : 0,
      center: fromCenter(from) - fromCenter(to),
      distance: Math.max(files, Math.abs(ranks)) - 1,
    };
  });
}

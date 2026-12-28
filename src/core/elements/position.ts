import { CHARGES, ELEMENTS, FIRE_LASTS, FIRE_WARNING, FLIGHT, ROCK_LASTS, type BoardEvent, type Elements } from "./elements";
import type { LivingMap } from "./map";

/*
 * O xadrez deste modo. O chess.js e o Stockfish não conhecem pedra, fogo nem rio, então as regras
 * e o adversário usam este tabuleiro. Ele precisa ser rápido: o adversário passa por centenas de
 * milhares de posições a cada lance.
 *
 * Casas de 0 (a1) a 63 (h8). Peças de 1 a 6 (peão, cavalo, bispo, torre, dama, rei), negativas para
 * as pretas.
 */
export const [PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING] = [1, 2, 3, 4, 5, 6];
const LETTERS = ".pnbrqk";

interface Ember {
  square: number;
  /** Quando a casa pega fogo. */
  at: number;
  until: number;
}

export interface Position {
  board: Int8Array;
  turn: 1 | -1;
  /** K, Q, k e q nos bits 1, 2, 4 e 8. */
  castling: number;
  /** A casa que um peão acabou de pular, ou -1. */
  passant: number;
  half: number;
  /** Quantos lances já foram jogados. */
  ply: number;
  /** Casas fechadas até este lance. Pedra é positiva e fogo é negativo. */
  closed: Int16Array;
  /** Casas acesas por um poder que ainda vão queimar. */
  embers: readonly Ember[];
  /** Quantos poderes restam às brancas e às pretas. */
  charges: readonly [number, number];
  /** O elemento das brancas e o das pretas, como índice de ELEMENTS. */
  elements: readonly [number, number];
  /** Onde estão o rei branco e o preto. */
  kings: readonly [number, number];
  map: LivingMap | null;
}

/** Um lance em um número só: origem, destino, promoção e se é um poder. */
export type Move = number;
const makeMove = (from: number, to: number, promotion = 0, power = false): Move =>
  from | (to << 6) | (promotion << 12) | (power ? 1 << 15 : 0);
export const fromOf = (move: Move) => move & 63;
export const toOf = (move: Move) => (move >> 6) & 63;
export const promotionOf = (move: Move) => (move >> 12) & 7;
export const isPower = (move: Move) => move >> 15 === 1;

export const nameOf = (square: number) => "abcdefgh"[square & 7] + ((square >> 3) + 1);
export const squareOf = (name: string) => name.charCodeAt(0) - 97 + (Number(name[1]) - 1) * 8;
const pieceLetter = (piece: number) => (piece > 0 ? LETTERS[piece].toUpperCase() : LETTERS[-piece]);

/** Para cada casa, os caminhos em cada direção: 0 a 3 são retas, 4 a 7 são diagonais. */
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
const inside = (file: number, rank: number) => file >= 0 && file < 8 && rank >= 0 && rank < 8;
const eachSquare = <T>(make: (file: number, rank: number) => T) =>
  Array.from({ length: 64 }, (_, square) => make(square & 7, square >> 3));
const RAYS = eachSquare((file, rank) =>
  STEPS.map(([x, y]) => {
    const ray: number[] = [];
    for (let n = 1; inside(file + x * n, rank + y * n); n++) ray.push((rank + y * n) * 8 + file + x * n);
    return ray;
  }),
);
const reach = (steps: number[][]) =>
  eachSquare((file, rank) =>
    steps.filter(([x, y]) => inside(file + x, rank + y)).map(([x, y]) => (rank + y) * 8 + file + x),
  );
const JUMPS = reach([[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]);
const NEIGHBORS = reach(STEPS);
const FLIGHTS = reach(
  Array.from({ length: (FLIGHT * 2 + 1) ** 2 }, (_, index) => [
    (index % (FLIGHT * 2 + 1)) - FLIGHT,
    Math.floor(index / (FLIGHT * 2 + 1)) - FLIGHT,
  ]).filter(([x, y]) => x !== 0 || y !== 0),
);
/** De onde um peão branco (0) ou preto (1) toma nesta casa. */
const PAWN_FROM = [reach([[-1, -1], [1, -1]]), reach([[-1, 1], [1, 1]])];

export function positionFrom(fen: string, elements: Elements, map: LivingMap | null): Position {
  const [rows, turn, rights, passant, half] = fen.split(" ");
  const board = new Int8Array(64);
  rows.split("/").forEach((row, index) => {
    let square = (7 - index) * 8;
    for (const char of row) {
      if (/\d/.test(char)) square += Number(char);
      else board[square++] = LETTERS.indexOf(char.toLowerCase()) * (char < "a" ? 1 : -1);
    }
  });
  return {
    board,
    turn: turn === "b" ? -1 : 1,
    castling: [..."KQkq"].reduce((sum, right, bit) => sum + (rights?.includes(right) ? 1 << bit : 0), 0),
    passant: passant && passant !== "-" ? squareOf(passant) : -1,
    half: Number(half ?? 0),
    ply: 0,
    closed: new Int16Array(64),
    embers: [],
    charges: [CHARGES[elements.white], CHARGES[elements.black]],
    elements: [ELEMENTS.indexOf(elements.white), ELEMENTS.indexOf(elements.black)],
    kings: [board.indexOf(KING), board.indexOf(-KING)],
    map,
  };
}

export function fenOf({ board, turn, castling, passant, half, ply }: Position): string {
  const rows = Array.from({ length: 8 }, (_, row) => {
    let text = "";
    for (let file = 0; file < 8; file++) text += pieceLetter(board[(7 - row) * 8 + file]);
    return text.replace(/\.+/g, (gap) => String(gap.length));
  });
  const rights = [..."KQkq"].filter((_, bit) => castling & (1 << bit)).join("") || "-";
  return [rows.join("/"), turn > 0 ? "w" : "b", rights, passant < 0 ? "-" : nameOf(passant), half, (ply >> 1) + 1].join(" ");
}

const isClosed = ({ closed, ply }: Position, square: number) => Math.abs(closed[square]) > ply;

/** Se um lado (1 ou -1) ataca esta casa. Pedra e fogo tapam o caminho. */
export function isAttacked(position: Position, square: number, by: number): boolean {
  const { board, closed, ply } = position;
  for (const from of PAWN_FROM[by > 0 ? 0 : 1][square]) if (board[from] === PAWN * by) return true;
  for (const from of JUMPS[square]) if (board[from] === KNIGHT * by) return true;
  for (const from of NEIGHBORS[square]) if (board[from] === KING * by) return true;
  for (let line = 0; line < 8; line++) {
    const slider = line < 4 ? ROOK : BISHOP;
    for (const from of RAYS[square][line]) {
      if (Math.abs(closed[from]) > ply) break;
      const piece = board[from] * by;
      if (piece === 0) continue;
      if (piece === slider || piece === QUEEN) return true;
      break;
    }
  }
  return false;
}

export const inCheck = (position: Position) =>
  isAttacked(position, position.kings[position.turn > 0 ? 0 : 1], -position.turn);

/** Os lances do lado da vez, sem conferir se o rei dele fica em xeque. */
export function pseudoMoves(position: Position, onlyCaptures = false): Move[] {
  const { board, closed, ply, turn, passant } = position;
  const moves: Move[] = [];
  const free = (square: number) => Math.abs(closed[square]) <= ply;
  const pawn = (from: number, to: number) => {
    if (to < 8 || to > 55) for (const piece of [QUEEN, KNIGHT, ROOK, BISHOP]) moves.push(makeMove(from, to, piece));
    else moves.push(makeMove(from, to));
  };
  for (let from = 0; from < 64; from++) {
    const piece = board[from] * turn;
    if (piece <= 0) continue;
    if (piece === PAWN) {
      const near = from + 8 * turn;
      if (near < 0 || near > 63) continue;
      if ((!onlyCaptures || near < 8 || near > 55) && board[near] === 0 && free(near)) {
        pawn(from, near);
        const far = near + 8 * turn;
        if (!onlyCaptures && from >> 3 === (turn > 0 ? 1 : 6) && board[far] === 0 && free(far)) moves.push(makeMove(from, far));
      }
      for (const to of PAWN_FROM[turn > 0 ? 1 : 0][from]) {
        if (!free(to)) continue;
        if (board[to] * turn < 0) pawn(from, to);
        // O peão que pulou pode ter sido levado ou queimado antes da resposta.
        else if (to === passant && board[to] === 0 && board[to - 8 * turn] === -PAWN * turn) moves.push(makeMove(from, to));
      }
    } else if (piece === KNIGHT || piece === KING) {
      for (const to of (piece === KNIGHT ? JUMPS : NEIGHBORS)[from]) {
        const target = board[to] * turn;
        if (target < 0 || (target === 0 && !onlyCaptures && free(to))) moves.push(makeMove(from, to));
      }
      if (piece === KING && !onlyCaptures) castles(position, from, moves);
    } else {
      const [first, last] = piece === ROOK ? [0, 4] : piece === BISHOP ? [4, 8] : [0, 8];
      for (let line = first; line < last; line++) {
        for (const to of RAYS[from][line]) {
          if (!free(to)) break;
          const target = board[to] * turn;
          if (target > 0) break;
          if (target < 0 || !onlyCaptures) moves.push(makeMove(from, to));
          if (target < 0) break;
        }
      }
    }
  }
  return moves;
}

function castles(position: Position, king: number, moves: Move[]) {
  const { board, castling, turn } = position;
  const home = turn > 0 ? 4 : 60;
  const rights = turn > 0 ? castling : castling >> 2;
  if (king !== home || (rights & 3) === 0 || isAttacked(position, home, -turn)) return;
  const open = (squares: number[]) => squares.every((square) => board[square] === 0 && !isClosed(position, square));
  if (rights & 1 && board[home + 3] === ROOK * turn && open([home + 1, home + 2]) && !isAttacked(position, home + 1, -turn)) {
    moves.push(makeMove(home, home + 2));
  }
  if (rights & 2 && board[home - 4] === ROOK * turn && open([home - 1, home - 2, home - 3]) && !isAttacked(position, home - 1, -turn)) {
    moves.push(makeMove(home, home - 2));
  }
}

/** Os poderes que o lado da vez pode usar, sem conferir se o rei dele fica em xeque. */
export function powerMoves(position: Position): Move[] {
  const { board, turn, charges, elements, embers } = position;
  const side = turn > 0 ? 0 : 1;
  if (charges[side] === 0) return [];
  const moves: Move[] = [];
  const open = (square: number) => board[square] === 0 && !isClosed(position, square);
  // Um peão nunca vai para a primeira nem para a última fileira por um poder.
  const fits = (piece: number, square: number) => Math.abs(piece) !== PAWN || (square > 7 && square < 56);
  const element = ELEMENTS[elements[side]];
  // O fogo só pega nas quatro fileiras do meio. Na fileira inicial, a dama ainda cercada não teria como fugir.
  for (let square = 0; square < 64; square++) {
    const piece = board[square] * turn;
    const lit = () => embers.some((ember) => ember.square === square);
    if (element === "fire") {
      if (square >= 16 && square < 48 && (open(square) || (piece < 0 && piece !== -KING)) && !lit()) moves.push(makeMove(square, square, 0, true));
    } else if (element === "earth") {
      if (open(square) && !lit()) moves.push(makeMove(square, square, 0, true));
    } else if (element === "water") {
      if (piece < 0 && piece !== -KING) {
        for (const to of NEIGHBORS[square]) if (open(to) && fits(piece, to)) moves.push(makeMove(square, to, 0, true));
      }
    } else if (piece > PAWN && piece !== KING) {
      // Um peão voando chegaria perto demais da promoção.
      for (const to of FLIGHTS[square]) if (open(to)) moves.push(makeMove(square, to, 0, true));
    }
  }
  if (element !== "air") return moves;
  // O que a peça já alcança andando não gasta um poder.
  const walks = new Set(pseudoMoves(position).map((move) => move & 4095));
  return moves.filter((move) => !walks.has(move & 4095));
}

/** Onde o lance e o tabuleiro contam o que fizeram, quando alguém quer saber. */
export type Log = (event: BoardEvent) => void;

/** O lance sozinho, antes de o tabuleiro se mexer. A vez já passou, mas o relógio do mapa ainda não andou. */
export function applyMove(position: Position, move: Move, log?: Log): Position {
  const { turn, ply, map } = position;
  const next: Position = { ...position, board: position.board.slice(), turn: -turn as 1 | -1, passant: -1, half: position.half + 1 };
  const { board } = next;
  const from = fromOf(move);
  const to = toOf(move);
  const side = turn > 0 ? 0 : 1;
  let arrived = to;

  if (isPower(move)) {
    next.charges = side === 0 ? [position.charges[0] - 1, position.charges[1]] : [position.charges[0], position.charges[1] - 1];
    next.half = 0;
    const element = ELEMENTS[position.elements[side]];
    if (element === "fire") {
      const at = ply + FIRE_WARNING;
      next.embers = [...position.embers, { square: to, at, until: at + FIRE_LASTS }];
      log?.({ kind: "ignite", square: nameOf(to) });
      return next;
    }
    if (element === "earth") {
      next.closed = position.closed.slice();
      next.closed[to] = ply + 1 + ROCK_LASTS;
      log?.({ kind: "rock", square: nameOf(to) });
      return next;
    }
    board[to] = board[from];
    board[from] = 0;
    log?.({ kind: element === "water" ? "push" : "fly", from: nameOf(from), to: nameOf(to) });
  } else {
    const piece = board[from] * turn;
    if (board[to] !== 0 || piece === PAWN) next.half = 0;
    if (piece === PAWN) {
      if (to === position.passant) board[to - 8 * turn] = 0;
      if (Math.abs(to - from) === 16) next.passant = (from + to) >> 1;
    }
    const promotion = promotionOf(move);
    board[to] = promotion ? promotion * turn : board[from];
    board[from] = 0;
    if (piece === KING) {
      next.kings = side === 0 ? [to, position.kings[1]] : [position.kings[0], to];
      if (Math.abs(to - from) === 2) {
        const [corner, landing] = to > from ? [to + 1, to - 1] : [to - 2, to + 1];
        board[landing] = board[corner];
        board[corner] = 0;
      }
    }
  }
  // O redemoinho leva quem chega nele, menos os reis.
  const exit = Math.abs(board[to]) === KING || !map ? null : map.whirlExit(to, ply);
  if (exit !== null && board[exit] === 0 && !isClosed(position, exit)) {
    board[exit] = board[to];
    board[to] = 0;
    arrived = exit;
    next.passant = -1;
    log?.({ kind: "carry", from: nameOf(to), to: nameOf(arrived) });
  }
  if (next.castling) next.castling = rightsLeft(board, next.castling);
  return next;
}

/** Quem saiu de casa perde o roque, por conta própria ou empurrado. */
function rightsLeft(board: Int8Array, castling: number) {
  let left = castling;
  if (board[4] !== KING) left &= ~3;
  if (board[60] !== -KING) left &= ~12;
  if (board[7] !== ROOK) left &= ~1;
  if (board[0] !== ROOK) left &= ~2;
  if (board[63] !== -ROOK) left &= ~4;
  if (board[56] !== -ROOK) left &= ~8;
  return left;
}

/** A vez do tabuleiro: queima o que estava aceso e faz o que o mapa avisou. O rei nunca sofre nada. */
export function settle(position: Position, log?: Log): Position {
  const ply = position.ply + 1;
  const next: Position = { ...position, ply };
  const due = position.embers.some(({ at }) => at === ply);
  const action = position.map?.actionAt(ply) ?? null;
  if (!due && !action) return next;
  next.board = position.board.slice();
  next.closed = position.closed.slice();
  const { board, closed } = next;

  function burn(square: number, until: number) {
    const piece = board[square];
    // O rei apaga o fogo com os pés, e assim ninguém fica protegido dentro das chamas.
    if (Math.abs(piece) === KING) return log?.({ kind: "fizzle", square: nameOf(square) });
    board[square] = 0;
    closed[square] = -Math.max(until, Math.abs(closed[square]));
    log?.({ kind: "burn", square: nameOf(square), piece: piece ? pieceLetter(piece) : null });
  }

  if (due) {
    for (const { square, at, until } of position.embers) if (at === ply) burn(square, until);
    next.embers = position.embers.filter(({ at }) => at !== ply);
  }
  if (action?.kind === "fire") for (const square of action.squares) burn(square, action.until);
  if (action?.kind === "rock") {
    for (const square of action.squares) {
      // Uma peça parada em cima segura a pedra.
      if (board[square] !== 0) log?.({ kind: "fizzle", square: nameOf(square) });
      else {
        closed[square] = Math.max(action.until, Math.abs(closed[square]));
        log?.({ kind: "rock", square: nameOf(square) });
      }
    }
  }
  if (action?.kind === "wave") {
    log?.({ kind: "wave", flow: action.flow });
    // Começa por quem está mais à frente, para uma fila de peças andar junto.
    const order = action.flow > 0 ? [...action.squares].reverse() : action.squares;
    for (const from of order) {
      const to = from + action.flow;
      if (board[from] === 0 || Math.abs(board[from]) === KING || to >> 3 !== from >> 3) continue;
      if (board[to] !== 0 || isClosed(next, to)) continue;
      board[to] = board[from];
      board[from] = 0;
      log?.({ kind: "drift", from: nameOf(from), to: nameOf(to) });
    }
  }
  if (next.castling) next.castling = rightsLeft(board, next.castling);
  return next;
}

/**
 * A posição depois do lance e da vez do tabuleiro, ou null se o rei de quem jogou ficasse em xeque.
 * O que o mapa avisou conta: abrir o próprio rei para uma torre que o fogo vai destapar também não vale.
 */
export function play(position: Position, move: Move): Position | null {
  const side = position.turn > 0 ? 0 : 1;
  const moved = applyMove(position, move);
  if (isAttacked(moved, moved.kings[side], moved.turn)) return null;
  const settled = settle(moved);
  // Sem nada de novo no tabuleiro, só uma pedra ou um fogo que acabou pode ter aberto uma linha.
  return isAttacked(settled, settled.kings[side], settled.turn) ? null : settled;
}

export function legalMoves(position: Position): Move[] {
  return [...pseudoMoves(position), ...powerMoves(position)].filter((move) => play(position, move) !== null);
}

/** Se o rei da vez não tem como escapar: está em xeque, ou o tabuleiro vai deixá-lo em xeque de qualquer jeito. */
export function isLost(position: Position): boolean {
  if (inCheck(position)) return true;
  const side = position.turn > 0 ? 0 : 1;
  return pseudoMoves(position).some((move) => {
    const moved = applyMove(position, move);
    return !isAttacked(moved, moved.kings[side], moved.turn);
  });
}

/** Um rei sozinho, ou com um cavalo ou bispo, não dá mate nem com poderes. */
export function isBare({ board }: Position): boolean {
  let minors = 0;
  for (const piece of board) {
    const kind = Math.abs(piece);
    if (kind === PAWN || kind === ROOK || kind === QUEEN) return false;
    if (kind === KNIGHT || kind === BISHOP) minors++;
  }
  return minors < 2;
}

/** Duas posições iguais para a regra da repetição. O mapa fica de fora: ele muda sempre. */
export const repetitionKey = (position: Position) =>
  `${position.board.join("")} ${position.turn} ${position.castling} ${position.charges.join("")}`;

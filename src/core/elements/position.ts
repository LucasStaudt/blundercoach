import {
  BOLT_JUMPS,
  COSTS,
  ELEMENTS,
  ENERGY,
  FIRE_LASTS,
  FIRE_WARNING,
  FREEZE_LASTS,
  STUN_LASTS,
  type BoardEvent,
  type Elements,
} from "./elements";
import type { LivingMap, MapEvent } from "./map";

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
  /**
   * Duas contagens por casa, uma depois da outra, cada uma com o lance em que acaba:
   * `CLOSED` (pedra positiva, fogo negativo) e `STILL` (a peça ali não se mexe nem ataca).
   * `SHOCK` só diz se foi um raio que parou a peça, para a tela mostrar.
   */
  marks: Int16Array;
  /** Casas acesas por um poder que ainda vão queimar. */
  embers: readonly Ember[];
  /** A energia das brancas e a das pretas. */
  energy: readonly [number, number];
  /** O elemento das brancas e o das pretas, como índice de ELEMENTS. */
  elements: readonly [number, number];
  /** Onde estão o rei branco e o preto. */
  kings: readonly [number, number];
  map: LivingMap | null;
}

export const [CLOSED, STILL, SHOCK] = [0, 64, 128];

/** Um lance em um número só: origem, destino e promoção. */
export type Move = number;
const makeMove = (from: number, to: number, promotion = 0): Move => from | (to << 6) | (promotion << 12);
export const fromOf = (move: Move) => move & 63;
export const toOf = (move: Move) => (move >> 6) & 63;
export const promotionOf = (move: Move) => move >> 12;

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
export const NEIGHBORS = reach(STEPS);
/** Que casas ficam a até tantas casas de distância, contando a diagonal como uma. */
const WITHIN = [0, 1, 2].map((far) =>
  eachSquare((file, rank) =>
    Array.from({ length: 64 }, (_, square) => square).filter((square) => {
      const distance = Math.max(Math.abs((square & 7) - file), Math.abs((square >> 3) - rank));
      return distance > 0 && distance <= far;
    }),
  ),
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
    marks: new Int16Array(192),
    embers: [],
    energy: [0, 0],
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

export const isClosed = ({ marks, ply }: Position, square: number) => Math.abs(marks[square]) > ply;
export const isStill = ({ marks, ply }: Position, square: number) => marks[STILL + square] > ply;
/** O elemento de quem tem a vez, e se a barra dele está cheia. */
export const elementOf = ({ elements, turn }: Position) => ELEMENTS[elements[turn > 0 ? 0 : 1]];
export const isCharged = (position: Position) => position.energy[position.turn > 0 ? 0 : 1] >= COSTS[elementOf(position)];

/** Se um lado (1 ou -1) ataca esta casa. Pedra e fogo tapam o caminho. Peça parada não ataca. */
export function isAttacked(position: Position, square: number, by: number): boolean {
  const { board, marks, ply } = position;
  const moves = (from: number) => marks[STILL + from] <= ply;
  for (const from of PAWN_FROM[by > 0 ? 0 : 1][square]) if (board[from] === PAWN * by && moves(from)) return true;
  for (const from of JUMPS[square]) if (board[from] === KNIGHT * by && moves(from)) return true;
  for (const from of NEIGHBORS[square]) if (board[from] === KING * by) return true;
  for (let line = 0; line < 8; line++) {
    const slider = line < 4 ? ROOK : BISHOP;
    for (const from of RAYS[square][line]) {
      if (Math.abs(marks[from]) > ply) break;
      const piece = board[from] * by;
      if (piece === 0) continue;
      if ((piece === slider || piece === QUEEN) && moves(from)) return true;
      break;
    }
  }
  return false;
}

export const inCheck = (position: Position) =>
  isAttacked(position, position.kings[position.turn > 0 ? 0 : 1], -position.turn);

/** Os lances do lado da vez, sem conferir se o rei dele fica em xeque. */
export function pseudoMoves(position: Position, onlyCaptures = false): Move[] {
  const { board, marks, ply, turn, passant } = position;
  const moves: Move[] = [];
  const free = (square: number) => Math.abs(marks[square]) <= ply;
  const pawn = (from: number, to: number) => {
    if (to < 8 || to > 55) for (const piece of [QUEEN, KNIGHT, ROOK, BISHOP]) moves.push(makeMove(from, to, piece));
    else moves.push(makeMove(from, to));
  };
  for (let from = 0; from < 64; from++) {
    const piece = board[from] * turn;
    if (piece <= 0 || marks[STILL + from] > ply) continue;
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

/** Para que lado fica uma casa vizinha. */
const heading = (from: number, to: number) => [(to & 7) - (from & 7), (to >> 3) - (from >> 3)] as const;

/** A casa seguinte nessa direção, ou -1 fora do tabuleiro. */
function beyond(square: number, [x, y]: readonly [number, number]) {
  const file = (square & 7) + x;
  const rank = (square >> 3) + y;
  return inside(file, rank) ? rank * 8 + file : -1;
}

/** O fogo só pega nas quatro fileiras do meio. Na fileira inicial, uma peça cercada não teria como fugir. */
const burnable = (square: number) => square >= 16 && square < 48;
const isKing = (piece: number) => Math.abs(piece) === KING;

/** Se esta peça pode ser empurrada para esta casa. Um peão nunca vai para a primeira nem para a última fileira. */
function slides(position: Position, from: number, to: number) {
  const { board } = position;
  const piece = board[from];
  if (piece === 0 || isKing(piece) || to < 0 || board[to] !== 0 || isClosed(position, to)) return false;
  return Math.abs(piece) !== PAWN || (to > 7 && to < 56);
}

/** As casas em que o lado da vez pode soltar o poder agora. Nenhum poder dá xeque sozinho. */
export function castsOf(position: Position): number[] {
  if (!isCharged(position)) return [];
  const { board, turn, embers, kings, marks, ply } = position;
  const element = elementOf(position);
  const enemy = (square: number) => board[square] * turn < 0 && !isKing(board[square]);
  const squares: number[] = [];
  for (let square = 0; square < 64; square++) {
    if (element === "fire") {
      const lit = embers.some((ember) => ember.square === square);
      if (burnable(square) && !lit && !isClosed(position, square) && (board[square] === 0 || enemy(square))) squares.push(square);
    } else if (element === "water") {
      if (marks[square] > ply) continue;
      const moves = NEIGHBORS[square].some((near) => enemy(near) && slides(position, near, beyond(near, heading(square, near))));
      if (!moves) continue;
      const after = applyCast(position, square);
      if (!isAttacked(after, kings[turn > 0 ? 1 : 0], turn)) squares.push(square);
    } else if (enemy(square) && !isStill(position, square)) squares.push(square);
  }
  return squares;
}

/** Onde o lance e o tabuleiro contam o que fizeram, quando alguém quer saber. */
export type Log = (event: BoardEvent) => void;

/** Solta o poder em uma casa. A barra esvazia, e a vez continua com o mesmo lado, que ainda faz o lance dele. */
export function applyCast(position: Position, square: number, log?: Log): Position {
  const { turn, ply } = position;
  const next: Position = {
    ...position,
    board: position.board.slice(),
    marks: position.marks.slice(),
    energy: turn > 0 ? [0, position.energy[1]] : [position.energy[0], 0],
    half: 0,
  };
  const { board } = next;
  const enemy = (at: number) => board[at] * turn < 0 && !isKing(board[at]);
  const element = elementOf(position);
  if (element === "fire") {
    // Pega na casa e nas duas ao lado, menos onde houver uma peça de quem soltou.
    for (const at of [square, beyond(square, [-1, 0]), beyond(square, [1, 0])]) {
      if (at < 0 || board[at] * turn > 0 || isClosed(next, at) || next.embers.some((ember) => ember.square === at)) continue;
      next.embers = [...next.embers, { square: at, at: ply + FIRE_WARNING, until: ply + FIRE_WARNING + FIRE_LASTS }];
      log?.({ kind: "ignite", square: nameOf(at) });
    }
  } else if (element === "water") {
    log?.({ kind: "splash", square: nameOf(square) });
    for (const near of [square, ...NEIGHBORS[square]]) douse(next, near, log);
    for (const near of NEIGHBORS[square]) {
      const to = beyond(near, heading(square, near));
      if (!enemy(near) || !slides(next, near, to)) continue;
      shift(next, near, to);
      log?.({ kind: "push", from: nameOf(near), to: nameOf(to) });
    }
    if (next.castling) next.castling = rightsLeft(board, next.castling);
  } else if (element === "ice") {
    hold(next, square, FREEZE_LASTS, "freeze", log);
  } else {
    strike(next, square, enemy, log);
  }
  return next;
}

/** O raio cai em uma peça e pula para a mais perto, até duas casas de distância. */
function strike(next: Position, square: number, enemy: (at: number) => boolean, log?: Log) {
  const hit: number[] = [];
  let target: number | undefined = square;
  log?.({ kind: "strike", square: nameOf(square) });
  while (target !== undefined && hit.length < BOLT_JUMPS) {
    const last = hit.at(-1);
    if (last !== undefined) log?.({ kind: "bolt", from: nameOf(last), to: nameOf(target) });
    hit.push(target);
    hold(next, target, STUN_LASTS, "stun", log);
    const from: number = target;
    target = [1, 2].flatMap((far) => WITHIN[far][from]).find((at) => enemy(at) && !hit.includes(at));
  }
}

/** Leva uma peça de uma casa a outra, com o gelo que houver nela. */
function shift({ board, marks }: Position, from: number, to: number) {
  board[to] = board[from];
  board[from] = 0;
  marks[STILL + to] = marks[STILL + from];
  marks[SHOCK + to] = marks[SHOCK + from];
  marks[STILL + from] = 0;
}

/** Apaga o fogo e o que ia pegar fogo nesta casa. */
function douse(next: Position, square: number, log?: Log) {
  const burning = -next.marks[square] > next.ply;
  const lit = next.embers.some((ember) => ember.square === square);
  if (!burning && !lit) return;
  if (burning) next.marks[square] = 0;
  if (lit) next.embers = next.embers.filter((ember) => ember.square !== square);
  log?.({ kind: "douse", square: nameOf(square) });
}

function hold(next: Position, square: number, lasts: number, kind: "freeze" | "stun", log?: Log) {
  next.marks[STILL + square] = Math.max(next.marks[STILL + square], next.ply + 1 + lasts);
  next.marks[SHOCK + square] = kind === "stun" ? 1 : 0;
  log?.({ kind, square: nameOf(square) });
}

/** O lance sozinho, antes de o tabuleiro se mexer. A vez já passou, mas o relógio do mapa ainda não andou. */
export function applyMove(position: Position, move: Move): Position {
  const { turn } = position;
  const next: Position = {
    ...position,
    board: position.board.slice(),
    marks: position.marks.slice(),
    turn: -turn as 1 | -1,
    passant: -1,
    half: position.half + 1,
  };
  const { board, marks } = next;
  const from = fromOf(move);
  const to = toOf(move);
  const side = turn > 0 ? 0 : 1;
  const piece = board[from] * turn;
  let captured = board[to] !== 0;
  if (piece === PAWN) {
    if (to === position.passant && (from & 7) !== (to & 7)) {
      board[to - 8 * turn] = 0;
      marks[STILL + to - 8 * turn] = 0;
      captured = true;
    }
    if (to - from === 16 * turn) next.passant = (from + to) >> 1;
  }
  if (captured || piece === PAWN) next.half = 0;
  const promotion = promotionOf(move);
  board[to] = promotion ? promotion * turn : board[from];
  board[from] = 0;
  marks[STILL + to] = 0;
  const energy: [number, number] = [next.energy[0], next.energy[1]];
  const gain = ENERGY.move + (captured ? ENERGY.capture : 0);
  energy[side] = Math.min(COSTS[ELEMENTS[next.elements[side]]], energy[side] + gain);
  next.energy = energy;
  if (piece === KING) {
    next.kings = side === 0 ? [to, position.kings[1]] : [position.kings[0], to];
    if (Math.abs(to - from) === 2) {
      const [corner, landing] = to > from ? [to + 1, to - 1] : [to - 2, to + 1];
      board[landing] = board[corner];
      board[corner] = 0;
    }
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

/** A vez do tabuleiro: queima o que estava aceso e faz o que o cenário avisou. O rei nunca sofre nada. */
export function settle(position: Position, log?: Log): Position {
  const ply = position.ply + 1;
  const next: Position = { ...position, ply };
  const due = position.embers.some(({ at }) => at === ply);
  const event = position.map?.startingAt(ply) ?? null;
  if (!due && !event) return next;
  next.board = position.board.slice();
  next.marks = position.marks.slice();
  const { board, marks } = next;

  function burn(square: number, until: number) {
    const piece = board[square];
    // O rei apaga o fogo com os pés, e assim ninguém fica protegido dentro das chamas.
    if (isKing(piece)) return log?.({ kind: "fizzle", square: nameOf(square) });
    board[square] = 0;
    marks[STILL + square] = 0;
    marks[square] = -Math.max(until, Math.abs(marks[square]));
    log?.({ kind: "burn", square: nameOf(square), piece: piece ? pieceLetter(piece) : null });
  }

  if (due) {
    for (const { square, at, until } of position.embers) if (at === ply) burn(square, until);
    next.embers = position.embers.filter(({ at }) => at !== ply);
  }
  if (event) act(next, event, burn, log);
  if (next.castling) next.castling = rightsLeft(board, next.castling);
  return next;
}

function act(next: Position, { kind, squares, flow, end }: MapEvent, burn: (square: number, until: number) => void, log?: Log) {
  const { board, marks, ply } = next;
  if (kind === "lava") for (const square of squares) burn(square, ply + FIRE_LASTS);
  if (kind === "iceberg") {
    for (const square of squares) {
      // Uma peça parada em cima segura a pedra.
      if (board[square] !== 0) log?.({ kind: "fizzle", square: nameOf(square) });
      else {
        marks[square] = Math.max(end, Math.abs(marks[square]));
        log?.({ kind: "rock", square: nameOf(square) });
      }
    }
  }
  if (kind === "tide") {
    log?.({ kind: "tide", ranks: [...new Set(squares.map((square) => (square >> 3) + 1))], flow });
    for (const square of squares) douse(next, square);
    // Começa por quem está mais à frente, para uma fila de peças andar junto.
    for (const from of flow > 0 ? [...squares].reverse() : squares) {
      const to = beyond(from, [flow, 0]);
      if (!slides(next, from, to)) continue;
      shift(next, from, to);
      log?.({ kind: "drift", from: nameOf(from), to: nameOf(to) });
    }
  }
  if (kind === "bolts") {
    for (const square of squares) {
      log?.({ kind: "strike", square: nameOf(square) });
      if (board[square] === 0 || isKing(board[square])) continue;
      // Cada lado perde uma resposta com a peça.
      marks[STILL + square] = Math.max(marks[STILL + square], ply + 2);
      marks[SHOCK + square] = 1;
      log?.({ kind: "stun", square: nameOf(square) });
    }
  }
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

export const legalMoves = (position: Position): Move[] =>
  pseudoMoves(position).filter((move) => play(position, move) !== null);

/** Se quem tem a vez ainda pode jogar, com o poder ou sem ele. */
export const hasMove = (position: Position) =>
  legalMoves(position).length > 0 || castsOf(position).some((square) => legalMoves(applyCast(position, square)).length > 0);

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
  `${position.board.join("")} ${position.turn} ${position.castling} ${position.energy.join(" ")}`;

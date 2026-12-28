import { DEFAULT_POSITION } from "chess.js";
import type { Color, Game, GameResult, Outcome, Promotion } from "../chess/game";
import { ELEMENTS, other, type BoardEvent, type ElementMove, type Elements, type PlayedElementMove } from "./elements";
import { LivingMap, type MapEventKind, type Scene } from "./map";
import {
  applyCast,
  applyMove,
  BISHOP,
  castsOf,
  fenOf,
  fromOf,
  hasMove,
  inCheck,
  isBare,
  isClosed,
  isLost,
  isStill,
  KNIGHT,
  legalMoves,
  nameOf,
  PAWN,
  positionFrom,
  promotionOf,
  QUEEN,
  repetitionKey,
  ROOK,
  settle,
  SHOCK,
  squareOf,
  toOf,
  type Move,
  type Position,
} from "./position";

/** Partida imutável do modo Powers: cada lance devolve uma partida nova. */
export interface ElementGame extends Game {
  moves: readonly PlayedElementMove[];
  elements: Elements;
  scene: Scene;
  /** De onde sai tudo o que o tabuleiro faz sozinho. Null deixa o tabuleiro quieto. */
  seed: number | null;
  /** As posições da partida, da inicial até a última. */
  positions: readonly Position[];
}

const PROMOTIONS: Record<Promotion, number> = { q: QUEEN, r: ROOK, b: BISHOP, n: KNIGHT };

export function createElementGame(
  elements: Elements,
  scene: Scene,
  seed: number | null,
  start: string = DEFAULT_POSITION,
): ElementGame {
  const position = positionFrom(start, elements, seed === null ? null : new LivingMap(scene, seed));
  return { start, fen: fenOf(position), moves: [], elements, scene, seed, positions: [position] };
}

export const positionOf = (game: ElementGame): Position => game.positions[game.positions.length - 1];
export const turnOf = (game: ElementGame): Color => (positionOf(game).turn > 0 ? "white" : "black");

export function describeMove(move: Move): ElementMove {
  const promotion = (Object.keys(PROMOTIONS) as Promotion[]).find((key) => PROMOTIONS[key] === promotionOf(move));
  return { from: nameOf(fromOf(move)), to: nameOf(toOf(move)), ...(promotion && { promotion }) };
}

export const movesOf = (position: Position): ElementMove[] => legalMoves(position).map(describeMove);

/** O poder já solto, esperando o lance que vem com ele. */
export interface Cast {
  square: string;
  position: Position;
  events: readonly BoardEvent[];
}

/** Solta o poder em uma casa, ou devolve null se ali não dá. Sempre sobra um lance para fazer depois. */
export function castOn(game: ElementGame, square: string): Cast | null {
  const position = positionOf(game);
  if (!castsOf(position).includes(squareOf(square))) return null;
  const events: BoardEvent[] = [];
  const charged = applyCast(position, squareOf(square), (event) => events.push(event));
  return legalMoves(charged).length > 0 ? { square, position: charged, events } : null;
}

/** As casas em que dá para soltar o poder agora. */
export const targetsOf = (game: ElementGame): string[] =>
  castsOf(positionOf(game)).map(nameOf).filter((square) => castOn(game, square));

const same = (a: ElementMove, b: ElementMove) => a.from === b.from && a.to === b.to && a.promotion === b.promotion;

/** Devolve a partida com o lance, e com o poder antes dele se houver, ou null se for ilegal. */
export function playElementMove(game: ElementGame, input: ElementMove): ElementGame | null {
  const cast = input.cast === undefined ? null : castOn(game, input.cast);
  if (input.cast !== undefined && !cast) return null;
  const position = cast?.position ?? positionOf(game);
  const legal = legalMoves(position);
  const move = legal.find((candidate) => same(describeMove(candidate), input));
  if (move === undefined) return null;
  const after: BoardEvent[] = [];
  const moved = applyMove(position, move);
  const settled = settle(moved, (event) => after.push(event));
  const power = cast ? `${POWER_NAMES[game.elements[turnOf(game)]]} ${cast.square}, ` : "";
  const played: PlayedElementMove = {
    ...describeMove(move),
    ...(cast && { cast: cast.square }),
    notation: power + notate(position, move, legal) + suffix(settled),
    events: cast?.events ?? [],
    charged: cast?.position ?? null,
    between: moved,
    after,
  };
  return { ...game, fen: fenOf(settled), moves: [...game.moves, played], positions: [...game.positions, settled] };
}

const POWER_NAMES: Record<(typeof ELEMENTS)[number], string> = { fire: "Fire", water: "Splash", ice: "Freeze", lightning: "Bolt" };

function notate(position: Position, move: Move, legal: readonly Move[]): string {
  const from = fromOf(move);
  const to = toOf(move);
  const kind = Math.abs(position.board[from]);
  if (kind === 6 && Math.abs(to - from) === 2) return to > from ? "O-O" : "O-O-O";
  const takes = position.board[to] !== 0 || (kind === PAWN && (from & 7) !== (to & 7)) ? "x" : "";
  if (kind === PAWN) {
    const promotion = promotionOf(move);
    return `${takes && nameOf(from)[0]}${takes}${nameOf(to)}${promotion ? `=${letter(promotion)}` : ""}`;
  }
  const rivals = legal
    .filter((one) => toOf(one) === to && fromOf(one) !== from && position.board[fromOf(one)] === position.board[from])
    .map(fromOf);
  const name = nameOf(from);
  let which = "";
  if (rivals.length > 0) {
    if (rivals.every((rival) => (rival & 7) !== (from & 7))) which = name[0];
    else which = rivals.every((rival) => rival >> 3 !== from >> 3) ? name[1] : name;
  }
  return `${letter(kind)}${which}${takes}${nameOf(to)}`;
}

const letter = (kind: number) => ".PNBRQK"[kind];

function suffix(position: Position) {
  if (!hasMove(position)) return isLost(position) ? "#" : "";
  return inCheck(position) ? "+" : "";
}

/** Refaz uma partida salva, ou devolve null se algum lance for impossível. */
export function elementGameFrom(
  moves: readonly ElementMove[],
  elements: Elements,
  scene: Scene,
  seed: number | null,
): ElementGame | null {
  let game: ElementGame | null = createElementGame(elements, scene, seed);
  for (const { from, to, promotion, cast } of moves) {
    game = game && playElementMove(game, { from, to, ...(promotion && { promotion }), ...(cast && { cast }) });
  }
  return game;
}

/** A partida como estava depois dos primeiros `count` lances. */
export function rewindElements(game: ElementGame, count: number): ElementGame {
  const positions = game.positions.slice(0, count + 1);
  return { ...game, moves: game.moves.slice(0, count), positions, fen: fenOf(positions[count]) };
}

export function resultOfElements(game: ElementGame): GameResult {
  const position = positionOf(game);
  if (!hasMove(position)) {
    return isLost(position) ? { kind: "checkmate", winner: other(turnOf(game)) } : { kind: "stalemate" };
  }
  if (isBare(position)) return { kind: "insufficient-material" };
  const key = repetitionKey(position);
  if (game.positions.filter((earlier) => repetitionKey(earlier) === key).length >= 3) return { kind: "repetition" };
  if (position.half >= 100) return { kind: "fifty-moves" };
  return { kind: "playing" };
}

export function outcomeOfElements(game: ElementGame, player: Color): Outcome | null {
  const result = resultOfElements(game);
  if (result.kind === "playing") return null;
  if (result.kind === "checkmate") return result.winner === player ? "win" : "loss";
  return "draw";
}

export function checkedKingOf(game: ElementGame): string | null {
  const position = positionOf(game);
  return inCheck(position) ? nameOf(position.kings[position.turn > 0 ? 0 : 1]) : null;
}

export const energyOf = (game: ElementGame, side: Color) => positionOf(game).energy[side === "white" ? 0 : 1];

/** O que o tabuleiro avisa que vai fazer em uma casa. */
export type WarningOf = "fire" | "rock" | "wave" | "bolt";

/** O que há em uma casa além da peça. */
export type Terrain =
  | { kind: "fire" | "rock" }
  /** Algo vai acontecer aqui daqui a tantos lances, contando os dos dois lados. */
  | { kind: "warning"; of: WarningOf; in: number; flow: 1 | -1 };

const WARNINGS: Record<MapEventKind, WarningOf> = {
  lava: "fire", iceberg: "rock", tide: "wave", bolts: "bolt",
};

/** O chão de cada casa que tem alguma coisa. Um aviso nunca aparece por cima de fogo ou pedra. */
export function terrainOf(position: Position): Map<string, Terrain> {
  const { map, ply, marks, embers } = position;
  const ground = new Map<string, Terrain>();
  const coming = map?.coming(ply) ?? null;
  const put = (squares: readonly number[], terrain: Terrain) => squares.forEach((square) => ground.set(nameOf(square), terrain));
  if (coming) put(coming.squares, { kind: "warning", of: WARNINGS[coming.kind], in: coming.start - ply, flow: coming.flow });
  for (const { square, at } of embers) put([square], { kind: "warning", of: "fire", in: at - ply, flow: 1 });
  for (let square = 0; square < 64; square++) {
    if (isClosed(position, square)) put([square], { kind: marks[square] > 0 ? "rock" : "fire" });
  }
  return ground;
}

/** As peças que não podem se mexer agora, e o que as parou. */
export function heldOf(position: Position): Map<string, "ice" | "lightning"> {
  const held = new Map<string, "ice" | "lightning">();
  for (let square = 0; square < 64; square++) {
    if (position.board[square] !== 0 && isStill(position, square)) {
      held.set(nameOf(square), position.marks[SHOCK + square] ? "lightning" : "ice");
    }
  }
  return held;
}

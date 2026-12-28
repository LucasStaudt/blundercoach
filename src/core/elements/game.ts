import { DEFAULT_POSITION } from "chess.js";
import type { Color, Game, GameResult, Outcome, Promotion } from "../chess/game";
import { ELEMENTS, other, type BoardEvent, type Element, type ElementMove, type Elements, type PlayedElementMove } from "./elements";
import { LivingMap, SECOND_WAVE, type MapEvent } from "./map";
import {
  applyMove,
  BISHOP,
  fenOf,
  fromOf,
  inCheck,
  isBare,
  isLost,
  isPower,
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
  toOf,
  type Move,
  type Position,
} from "./position";

/** Partida imutável do modo Powers: cada lance devolve uma partida nova. */
export interface ElementGame extends Game {
  moves: readonly PlayedElementMove[];
  elements: Elements;
  /** De onde sai tudo o que o tabuleiro faz sozinho. Null deixa o tabuleiro quieto. */
  seed: number | null;
  /** As posições da partida, da inicial até a última. */
  positions: readonly Position[];
}

const PROMOTIONS: Record<Promotion, number> = { q: QUEEN, r: ROOK, b: BISHOP, n: KNIGHT };
const POWER_NAMES: Record<Element, string> = { fire: "Fire", water: "Push", earth: "Rock", air: "Fly" };

export function createElementGame(elements: Elements, seed: number | null, start: string = DEFAULT_POSITION): ElementGame {
  const position = positionFrom(start, elements, seed === null ? null : new LivingMap(seed));
  return { start, fen: fenOf(position), moves: [], elements, seed, positions: [position] };
}

export const positionOf = (game: ElementGame): Position => game.positions[game.positions.length - 1];
export const turnOf = (game: ElementGame): Color => (positionOf(game).turn > 0 ? "white" : "black");

export function describeMove(position: Position, move: Move): ElementMove {
  const promotion = (Object.keys(PROMOTIONS) as Promotion[]).find((key) => PROMOTIONS[key] === promotionOf(move));
  return {
    from: nameOf(fromOf(move)),
    to: nameOf(toOf(move)),
    ...(promotion && { promotion }),
    ...(isPower(move) && { element: ELEMENTS[position.elements[position.turn > 0 ? 0 : 1]] }),
  };
}

/** Os lances comuns e os poderes de quem tem a vez. */
export function movesOf(game: ElementGame): ElementMove[] {
  const position = positionOf(game);
  return legalMoves(position).map((move) => describeMove(position, move));
}

const same = (a: ElementMove, b: ElementMove) =>
  a.from === b.from && a.to === b.to && a.promotion === b.promotion && a.element === b.element;

/** Devolve a partida com o lance, ou null se ele for ilegal. */
export function playElementMove(game: ElementGame, input: ElementMove): ElementGame | null {
  const position = positionOf(game);
  const legal = legalMoves(position);
  const move = legal.find((candidate) => same(describeMove(position, candidate), input));
  if (move === undefined) return null;
  const events: BoardEvent[] = [];
  const after: BoardEvent[] = [];
  const moved = applyMove(position, move, (event) => events.push(event));
  const settled = settle(moved, (event) => after.push(event));
  const played: PlayedElementMove = {
    ...describeMove(position, move),
    notation: notate(position, move, legal) + suffix(settled),
    events,
    between: moved,
    after,
  };
  return { ...game, fen: fenOf(settled), moves: [...game.moves, played], positions: [...game.positions, settled] };
}

function notate(position: Position, move: Move, legal: readonly Move[]): string {
  const from = fromOf(move);
  const to = toOf(move);
  if (isPower(move)) {
    const { element } = describeMove(position, move);
    return `${POWER_NAMES[element!]} ${from === to ? nameOf(to) : `${nameOf(from)}-${nameOf(to)}`}`;
  }
  const kind = Math.abs(position.board[from]);
  if (kind === 6 && Math.abs(to - from) === 2) return to > from ? "O-O" : "O-O-O";
  const takes = position.board[to] !== 0 || (kind === PAWN && (from & 7) !== (to & 7)) ? "x" : "";
  if (kind === PAWN) {
    const promotion = promotionOf(move);
    return `${takes && nameOf(from)[0]}${takes}${nameOf(to)}${promotion ? `=${letter(promotion)}` : ""}`;
  }
  const rivals = legal
    .filter((one) => !isPower(one) && toOf(one) === to && fromOf(one) !== from && position.board[fromOf(one)] === position.board[from])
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

const hasMove = (position: Position) => legalMoves(position).length > 0;

/** Refaz uma partida salva, ou devolve null se algum lance for impossível. */
export function elementGameFrom(moves: readonly ElementMove[], elements: Elements, seed: number | null): ElementGame | null {
  let game: ElementGame | null = createElementGame(elements, seed);
  for (const { from, to, promotion, element } of moves) {
    game = game && playElementMove(game, { from, to, ...(promotion && { promotion }), ...(element && { element }) });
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

export const chargesOf = (game: ElementGame, side: Color) => positionOf(game).charges[side === "white" ? 0 : 1];

/** O que há em uma casa além da peça. */
export type Terrain =
  | { kind: "fire" | "rock" | "whirlwind" }
  | { kind: "river"; flow: 1 | -1 }
  /** Algo vai acontecer aqui daqui a tantos lances, contando os dos dois lados. */
  | { kind: "warning"; of: "fire" | "rock" | "wave" | "whirlwind"; in: number; flow: 1 | -1 };

/** O chão de cada casa que tem alguma coisa. Um aviso aparece por cima do rio, mas nunca de fogo ou pedra. */
export function terrainOf(position: Position): Map<string, Terrain> {
  const { map, ply, closed, embers } = position;
  const ground = new Map<string, Terrain>();
  const active = map?.active(ply) ?? null;
  const coming = map?.coming(ply) ?? null;
  const put = (squares: readonly number[], terrain: Terrain) => squares.forEach((square) => ground.set(nameOf(square), terrain));

  if (active?.kind === "river") put(active.first, { kind: "river", flow: active.flow });
  if (active?.kind === "whirlwind") put(active.first, { kind: "whirlwind" });
  if (coming) put(coming.first, warningOf(coming, coming.start - ply));
  const again = active && active.start + SECOND_WAVE - ply;
  if (active && again! > 0 && active.kind !== "whirlwind") put(active.second, warningOf(active, again!));
  for (const { square, at } of embers) put([square], { kind: "warning", of: "fire", in: at - ply, flow: 1 });
  for (let square = 0; square < 64; square++) {
    if (Math.abs(closed[square]) > ply) put([square], { kind: closed[square] > 0 ? "rock" : "fire" });
  }
  return ground;
}

function warningOf({ kind, flow }: MapEvent, moves: number): Terrain {
  const of = ({ volcano: "fire", quake: "rock", river: "wave", whirlwind: "whirlwind" } as const)[kind];
  return { kind: "warning", of, in: moves, flow };
}

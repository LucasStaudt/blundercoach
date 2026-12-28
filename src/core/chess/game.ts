import { Chess, DEFAULT_POSITION, type Square } from "chess.js";

export type Color = "white" | "black";
export type Promotion = "q" | "r" | "b" | "n";

export interface MoveInput {
  from: string;
  to: string;
  promotion?: Promotion;
}

interface PlayedMove extends MoveInput {
  /** Notação padrão em inglês, como "Nf3". */
  notation: string;
}

/** Partida imutável: cada lance devolve uma partida nova. */
export interface Game {
  /** Posição em que a partida começou. */
  start: string;
  moves: readonly PlayedMove[];
  fen: string;
}

/** Como a partida terminou para quem joga. É o que um rating precisa saber. */
export type Outcome = "win" | "loss" | "draw";

export type GameResult =
  | { kind: "playing" }
  | { kind: "checkmate"; winner: Color }
  | { kind: "stalemate" | "repetition" | "fifty-moves" | "insufficient-material" };

/** Refaz a partida desde o início, porque a repetição depende de todos os lances. */
function replay(game: Game) {
  const chess = new Chess(game.start);
  for (const { from, to, promotion } of game.moves) chess.move({ from, to, promotion });
  return chess;
}

/** Começa da posição inicial do xadrez ou de outra, que precisa ter os dois reis. */
export function createGame(start: string = DEFAULT_POSITION): Game {
  return { start, moves: [], fen: new Chess(start).fen() };
}

/** Refaz uma partida salva, ou devolve null se algum lance for impossível. */
export function gameFrom(moves: readonly MoveInput[], start?: string): Game | null {
  let game: Game | null = createGame(start);
  for (const move of moves) game = game && playMove(game, move);
  return game;
}

export function turnOf(game: Game): Color {
  return game.fen.split(" ")[1] === "w" ? "white" : "black";
}

/** Devolve a partida com o lance, ou null se ele for ilegal. */
export function playMove(game: Game, input: MoveInput): Game | null {
  const chess = replay(game);
  const legal = chess
    .moves({ square: input.from as Square, verbose: true })
    .find((move) => move.to === input.to && move.promotion === input.promotion);
  if (!legal) return null;
  const { san } = chess.move(legal.san);
  return {
    ...game,
    moves: [...game.moves, { ...input, notation: san }],
    fen: chess.fen(),
  };
}

/** Joga um lance escrito em notação padrão, como "Nf3". */
export function playNotation(game: Game, notation: string): Game | null {
  const move = new Chess(game.fen).moves({ verbose: true }).find(({ san }) => san === notation);
  return move ? playMove(game, moveInput(move)) : null;
}

/** A partida como estava depois dos primeiros `count` lances. */
export function rewind(game: Game, count: number): Game {
  const earlier = { ...game, moves: game.moves.slice(0, count) };
  return { ...earlier, fen: replay(earlier).fen() };
}

export function legalMoves(game: Game): MoveInput[] {
  return new Chess(game.fen).moves({ verbose: true }).map(moveInput);
}

function moveInput({ from, to, promotion }: { from: string; to: string; promotion?: string }): MoveInput {
  return { from, to, ...(promotion && { promotion: promotion as Promotion }) };
}

/** As posições da partida, da inicial até a última. */
export function positionsOf(game: Game): string[] {
  const chess = new Chess(game.start);
  return [
    chess.fen(),
    ...game.moves.map(({ from, to, promotion }) => {
      chess.move({ from, to, promotion });
      return chess.fen();
    }),
  ];
}

/** Casa do rei que está em xeque, para destacar no tabuleiro. */
export function checkedKing(game: Game): string | null {
  const chess = new Chess(game.fen);
  if (!chess.inCheck()) return null;
  return chess.findPiece({ type: "k", color: chess.turn() })[0] ?? null;
}

export function resultOf(game: Game): GameResult {
  const chess = replay(game);
  if (chess.isCheckmate()) {
    return { kind: "checkmate", winner: turnOf(game) === "white" ? "black" : "white" };
  }
  if (chess.isStalemate()) return { kind: "stalemate" };
  if (chess.isInsufficientMaterial()) return { kind: "insufficient-material" };
  if (chess.isThreefoldRepetition()) return { kind: "repetition" };
  if (chess.isDrawByFiftyMoves()) return { kind: "fifty-moves" };
  return { kind: "playing" };
}

/** O resultado do lado de quem joga, ou null com a partida em andamento. */
export function outcomeOf(game: Game, player: Color): Outcome | null {
  const result = resultOf(game);
  if (result.kind === "playing") return null;
  if (result.kind === "checkmate") return result.winner === player ? "win" : "loss";
  return "draw";
}

/** Converte "e7e8q", o formato do Stockfish. */
export function parseEngineMove(uci: string): MoveInput {
  const promotion = uci[4] as Promotion | undefined;
  return { from: uci.slice(0, 2), to: uci.slice(2, 4), ...(promotion && { promotion }) };
}

/** O contrário de `parseEngineMove`. */
export function engineMoveOf({ from, to, promotion = "" }: { from: string; to: string; promotion?: string }) {
  return from + to + promotion;
}

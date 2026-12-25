import { Chess, type PieceSymbol } from "chess.js";
import { parseEngineMove } from "../chess/game";
import type { PieceName } from "./facts";

/** O que um lance bom faz no tabuleiro. Só o que as regras confirmam. */
export type MoveIdea = { from: string; to: string; piece: PieceName } & (
  | { kind: "mate" | "check" | "castle" | "promote" }
  /** Toma uma peça. `free` quando ninguém pode tomar de volta. */
  | { kind: "capture"; taken: PieceName; free: boolean }
  /** Tira do lugar uma peça que estava atacada e sem defesa, ou atacada por outra de menos valor. */
  | { kind: "rescue" }
  /** Passa a atacar uma peça de mais valor, ou sem defesa. */
  | { kind: "threat"; target: PieceName }
  | { kind: "develop" }
  | { kind: "improve" }
);

const NAMES: Record<PieceSymbol, PieceName> = {
  p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king",
};
const VALUES: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };

/** A ideia mais importante do lance, na ordem em que vale a pena procurar: xeques, capturas, ameaças. */
export function ideaOfMove(fen: string, uci: string): MoveIdea {
  const before = new Chess(fen);
  const after = new Chess(fen);
  const move = after.move(parseEngineMove(uci));
  const { from, to, color } = move;
  const rival = color === "w" ? "b" : "w";
  const about = { from, to, piece: NAMES[move.piece] };
  if (after.isCheckmate()) return { ...about, kind: "mate" };
  if (move.promotion) return { ...about, kind: "promote" };
  if (move.captured) {
    const free = !after.moves({ verbose: true }).some((reply) => reply.to === to);
    return { ...about, kind: "capture", taken: NAMES[move.captured], free };
  }
  if (after.isCheck()) return { ...about, kind: "check" };
  if (move.isKingsideCastle() || move.isQueensideCastle()) return { ...about, kind: "castle" };

  const cheapest = (square: typeof from) =>
    Math.min(...before.attackers(square, rival).map((attacker) => VALUES[before.get(attacker)!.type]));
  const attacked = before.isAttacked(from, rival);
  if (move.piece !== "p" && move.piece !== "k" && attacked) {
    if (!before.isAttacked(from, color) || cheapest(from) < VALUES[move.piece]) return { ...about, kind: "rescue" };
  }
  const targets = after
    .board()
    .flat()
    .filter((spot) => spot !== null)
    .filter((spot) => spot.color === rival && spot.type !== "k" && after.attackers(spot.square, color).includes(to))
    .filter((spot) => VALUES[spot.type] > VALUES[move.piece] || !after.isAttacked(spot.square, rival))
    .sort((a, b) => VALUES[b.type] - VALUES[a.type]);
  if (targets[0]) return { ...about, kind: "threat", target: NAMES[targets[0].type] };
  const home = color === "w" ? "1" : "8";
  if ((move.piece === "n" || move.piece === "b") && from[1] === home) return { ...about, kind: "develop" };
  return { ...about, kind: "improve" };
}

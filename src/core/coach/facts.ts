import { Chess, type Move, type PieceSymbol, type Square } from "chess.js";

/** O que aconteceu no tabuleiro. Só entra aqui o que a análise ou as regras confirmam. */
export type Fact =
  | { kind: "missed-mate"; moves: number }
  | { kind: "allowed-mate"; moves: number; reply: string }
  /** Uma peça ficou onde o adversário toma de graça. */
  | { kind: "loose-piece"; piece: PieceName; square: string; taker: PieceName; moved: boolean }
  /** Dá para tomar uma peça, e o que volta em troca vale menos. */
  | { kind: "bad-trade"; piece: PieceName; square: string; taker: PieceName; moved: boolean }
  /** Um lance do adversário ataca duas peças de uma vez. */
  | { kind: "fork"; piece: PieceName; square: string; targets: readonly [PieceName, PieceName] }
  | { kind: "lost-material"; reply: string }
  | { kind: "missed-material"; piece: PieceName }
  | { kind: "worse-position"; reply: string; recapture?: string };

export type FactKind = Fact["kind"];

export const FACT_KINDS: readonly FactKind[] = [
  "missed-mate",
  "allowed-mate",
  "loose-piece",
  "bad-trade",
  "fork",
  "lost-material",
  "missed-material",
  "worse-position",
];

export type PieceName = "pawn" | "knight" | "bishop" | "rook" | "queen" | "king";

const NAMES: Record<PieceSymbol, PieceName> = {
  p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king",
};
const VALUES: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const MATE = 90_000;
/** Até onde seguimos a continuação para ver o que ela ganha ou perde. */
const LINE_LIMIT = 8;

export interface FactInput {
  /** A posição antes do erro. */
  fen: string;
  /** O lance jogado, como "e2e4". */
  played: string;
  /** Notas do lado de quem errou, antes e depois do lance. */
  before: number;
  after: number;
  /** A melhor continuação antes do lance e a resposta do adversário depois dele. */
  bestLine: readonly string[];
  replyLine: readonly string[];
}

export function describeMistake({ fen, played, before, after, bestLine, replyLine }: FactInput): Fact {
  if (before > MATE) return { kind: "missed-mate", moves: 100_000 - before };
  const position = new Chess(fen);
  const mistake = play(position, played);
  const [reply, backMove] = walk(position.fen(), replyLine);
  if (!reply) return { kind: "worse-position", reply: "" };
  if (after < -MATE) return { kind: "allowed-mate", moves: Math.max(100_000 + after, 1), reply: reply.san };

  const lost = -balanceChange(position.fen(), replyLine, reply.color);
  const paid = VALUES[mistake.captured ?? "k"] % 100;
  if (lost + paid < 0) {
    if (reply.captured && reply.captured !== "p") {
      const back = canRecapture(position.fen(), replyLine[0]) ? VALUES[reply.piece] : 0;
      const kind = back + paid > 0 ? "bad-trade" : "loose-piece";
      if (VALUES[reply.captured] - back - paid >= 2) {
        return {
          kind,
          piece: NAMES[reply.captured],
          square: reply.to,
          taker: NAMES[reply.piece],
          moved: reply.to === mistake.to,
        };
      }
    }
    const targets = forkedBy(reply);
    if (targets) return { kind: "fork", piece: NAMES[reply.piece], square: reply.to, targets };
    return { kind: "lost-material", reply: reply.san };
  }
  const [best] = walk(fen, bestLine);
  const won = balanceChange(fen, bestLine, mistake.color);
  if (best?.captured && best.captured !== "p" && won >= 2 && won > paid) {
    return { kind: "missed-material", piece: NAMES[best.captured] };
  }
  if (!mistake.captured && reply.captured && backMove?.captured && backMove.to === reply.to &&
      VALUES[reply.captured] === VALUES[backMove.captured] && !reply.promotion && !backMove.promotion) {
    return { kind: "worse-position", reply: reply.san, recapture: backMove.san };
  }
  return { kind: "worse-position", reply: reply.san };
}

function play(chess: Chess, move: string): Move {
  return chess.move({ from: move.slice(0, 2), to: move.slice(2, 4), promotion: move[4] });
}

function walk(fen: string, line: readonly string[]): Move[] {
  const chess = new Chess(fen);
  return line.slice(0, LINE_LIMIT).map((move) => play(chess, move));
}

/** Quanto material `side` ganha na linha, medido quando as trocas acabam. */
function balanceChange(fen: string, line: readonly string[], side: "w" | "b") {
  let balance = 0;
  let settled = 0;
  const moves = walk(fen, line);
  moves.forEach((move, index) => {
    const gain = (move.captured ? VALUES[move.captured] : 0) + (move.promotion ? VALUES[move.promotion] - 1 : 0);
    balance += move.color === side ? gain : -gain;
    const next = moves[index + 1];
    if (next && !next.captured && !next.san.includes("+")) settled = balance;
    // Linha curta: só contar a captura isolada se não existir recaptura legal.
    if (moves.length === 1 && move.captured && !canRecapture(fen, line[0])) settled = balance;
  });
  return settled;
}

function canRecapture(fen: string, capture: string) {
  const chess = new Chess(fen);
  const { to } = play(chess, capture);
  return chess.moves({ verbose: true }).some((move) => move.to === to);
}

/** Duas peças de valor atacadas pela mesma peça, que não pode ser tomada. */
function forkedBy(move: Move): [PieceName, PieceName] | null {
  const chess = new Chess(move.after);
  const enemy = chess.turn();
  if (chess.isAttacked(move.to as Square, enemy)) return null;
  const attacker = VALUES[move.piece];
  const targets = chess
    .board()
    .flat()
    .filter((piece) => piece !== null)
    .filter(
      ({ color, type, square }) =>
        color === enemy &&
        type !== "p" &&
        chess.attackers(square, move.color).includes(move.to) &&
        (VALUES[type] > attacker || !chess.isAttacked(square, enemy)),
    )
    .sort((a, b) => VALUES[b.type] - VALUES[a.type]);
  return targets.length >= 2 ? [NAMES[targets[0].type], NAMES[targets[1].type]] : null;
}

import { chooseFrom, depthOf, type Candidate, type Sight } from "../engine/sight";
import { readInstincts, type Instinct } from "../engine/instinct";
import { ELEMENTS, type ElementMove } from "./elements";
import { describeMove, positionOf, type ElementGame } from "./game";
import {
  BISHOP,
  fenOf,
  fromOf,
  inCheck,
  isAttacked,
  isLost,
  KING,
  KNIGHT,
  PAWN,
  play,
  powerMoves,
  promotionOf,
  pseudoMoves,
  QUEEN,
  repetitionKey,
  ROOK,
  toOf,
  type Move,
  type Position,
} from "./position";

/*
 * O adversário deste modo. O Stockfish não sabe jogar em um tabuleiro que muda, então aqui há uma
 * busca pequena, que joga o que está avisado no mapa como qualquer outra consequência do lance.
 * Ela entrega notas por profundidade, no mesmo formato do Stockfish, e quem escolhe o lance
 * continua sendo o jeito de jogar de cada adversário.
 */

const MATE = 100_000;
/** Valor de cada peça, em centésimos de peão. */
const VALUES = [0, 100, 310, 325, 500, 950, 0];
/** Quanto vale um poder guardado. Sem isso, o adversário gastaria tudo no começo. */
const CHARGE = 45;
/** Lances muito piores que o melhor não precisam de nota exata. */
const MARGIN = 500;
/** Quantos poderes o adversário olha a fundo, depois de uma olhada rápida em todos. */
const POWERS_AT_ROOT = 6;

/** Quanto um poder pode ficar abaixo do melhor lance comum para um adversário que pesa pouco as notas. */
const WASTE = 60;

/** O valor de cada peça em cada casa, do lado das brancas: centro, avanço e rei protegido. */
const PLACES = VALUES.map((value, kind) =>
  Array.from({ length: 64 }, (_, square) => {
    const file = square & 7;
    const rank = square >> 3;
    const center = 3.5 - Math.max(Math.abs(file - 3.5), Math.abs(rank - 3.5));
    const middle = 3.5 - Math.abs(file - 3.5);
    if (kind === PAWN) return value + (rank - 1) * 4 + (rank > 1 ? middle * rank * 2 : 0) + (rank === 6 ? 40 : rank === 5 ? 15 : 0);
    if (kind === KNIGHT) return value + center * 16 - 24 - (rank === 0 ? 10 : 0);
    if (kind === BISHOP) return value + center * 8 - 8 - (rank === 0 ? 14 : 0);
    if (kind === ROOK) return value + middle * 3 + (rank === 6 ? 20 : 0);
    if (kind === QUEEN) return value + center * 4;
    return 0;
  }),
);
const KING_SAFE = Array.from({ length: 64 }, (_, square) => {
  const file = square & 7;
  return -(square >> 3) * 22 + (file > 5 || file < 3 ? 22 : 0);
});
const KING_ACTIVE = Array.from({ length: 64 }, (_, square) => {
  return 12 * (3.5 - Math.max(Math.abs((square & 7) - 3.5), Math.abs((square >> 3) - 3.5)));
});

/** A nota da posição parada, para quem tem a vez. */
function evaluate(position: Position): number {
  const { board, turn, charges, embers, kings } = position;
  let score = (charges[0] - charges[1]) * CHARGE;
  let heavy = 0;
  let bishops = 0;
  for (let square = 0; square < 64; square++) {
    const piece = board[square];
    if (piece === 0) continue;
    const kind = piece > 0 ? piece : -piece;
    if (kind === KING) continue;
    if (kind > PAWN) heavy += VALUES[kind];
    if (kind === BISHOP) bishops += piece > 0 ? 1 : -1;
    score += piece > 0 ? PLACES[kind][square] : -PLACES[kind][square ^ 56];
  }
  score += bishops * 12;
  const danger = Math.min(1, heavy / 5000);
  score += danger * (KING_SAFE[kings[0]] - KING_SAFE[kings[1] ^ 56]);
  score += (1 - danger) * (KING_ACTIVE[kings[0]] - KING_ACTIVE[kings[1]]);
  // Com o outro lado sem defesa, o rei dele vai para o canto e o nosso chega perto.
  if (heavy < 2000 && Math.abs(score) > 300) {
    const weak = kings[score > 0 ? 1 : 0];
    const apart = Math.max(Math.abs((kings[0] & 7) - (kings[1] & 7)), Math.abs((kings[0] >> 3) - (kings[1] >> 3)));
    score += Math.sign(score) * (60 - KING_ACTIVE[weak] * 2 - apart * 6);
  }
  // Uma peça em uma casa acesa vai ter de gastar um lance para sair.
  for (const { square } of embers) {
    const piece = board[square];
    if (Math.abs(piece) !== KING) score -= Math.sign(piece) * VALUES[Math.abs(piece)] * 0.08;
  }
  return score * turn + 10;
}

class OutOfTime extends Error {}

/** Uma busca, com o que ela precisa lembrar. */
class Search {
  private nodes = 0;
  private readonly history = new Int32Array(4096);

  constructor(
    private readonly past: ReadonlySet<string>,
    private readonly deadline: number,
  ) {}

  /** A nota para quem tem a vez. `height` é a distância até a raiz. */
  score(position: Position, depth: number, alpha: number, beta: number, height: number): number {
    if ((++this.nodes & 1023) === 0 && Date.now() > this.deadline) throw new OutOfTime();
    if (position.half >= 100 || (height <= 2 && this.past.has(repetitionKey(position)))) return 0;
    const checked = inCheck(position);
    if (depth <= 0 && !checked) return this.captures(position, alpha, beta, 0);
    if (height > 24) return evaluate(position);
    const moves = this.order(position, pseudoMoves(position));
    // As respostas com poder só pesam perto da raiz, e só as que mexem com alguma peça.
    if (depth > 0 && height <= 2) moves.push(...sharpPowers(position, checked));
    let best = -Infinity;
    for (const move of moves) {
      const next = play(position, move);
      if (!next) continue;
      const score = -this.score(next, depth - (checked && depth <= 0 ? 0 : 1), -beta, -Math.max(alpha, best), height + 1);
      if (score > best) best = score;
      if (best >= beta) {
        this.history[move & 4095] += depth * depth;
        break;
      }
    }
    if (best > -Infinity) return best;
    // Sem lances comuns, ainda pode haver um poder que salve.
    if (powerMoves(position).some((move) => play(position, move))) return evaluate(position);
    return checked || isLost(position) ? height - MATE : 0;
  }

  /** Segue só as trocas, para não parar no meio de uma. */
  private captures(position: Position, alpha: number, beta: number, height: number): number {
    let best = evaluate(position);
    if (best >= beta || height > 6) return best;
    for (const move of this.order(position, pseudoMoves(position, true))) {
      const gain = VALUES[Math.abs(position.board[toOf(move)])] + (promotionOf(move) ? 800 : 0);
      if (best + gain + 150 < alpha) continue;
      const next = play(position, move);
      if (!next) continue;
      best = Math.max(best, -this.captures(next, -beta, -Math.max(alpha, best), height + 1));
      if (best >= beta) break;
    }
    return best;
  }

  private order({ board }: Position, moves: Move[]) {
    const weight = (move: Move) => {
      const taken = Math.abs(board[toOf(move)]);
      if (taken) return 1e6 + VALUES[taken] * 10 - VALUES[Math.abs(board[fromOf(move)])];
      return promotionOf(move) === QUEEN ? 1e6 : Math.min(this.history[move & 4095], 9e5);
    };
    const weights = new Map(moves.map((move) => [move, weight(move)]));
    return moves.sort((a, b) => weights.get(b)! - weights.get(a)!);
  }
}

/** Os poderes que ameaçam, tiram ou salvam uma peça. Os outros quase nunca mudam a conta. */
function sharpPowers(position: Position, checked: boolean): Move[] {
  const { board, turn, elements } = position;
  const moves = powerMoves(position);
  if (moves.length === 0) return moves;
  const element = ELEMENTS[elements[turn > 0 ? 0 : 1]];
  if (element === "fire") return checked ? [] : moves.filter((move) => Math.abs(board[toOf(move)]) > PAWN);
  if (checked) return moves;
  if (element === "earth") return [];
  return moves.filter((move) => {
    const from = fromOf(move);
    if (Math.abs(board[from]) === PAWN) return false;
    // A água empurra o que está atacado ou o que ataca. O ar salva ou leva para cima de alguém.
    return isAttacked(position, element === "water" ? toOf(move) : from, element === "water" ? turn : -turn);
  });
}

const finalScore = ({ scores }: Candidate) => scores[scores.length - 1];

interface ElementCandidate extends Candidate {
  input: ElementMove;
}

/** Todos os lances que valem a pena, com a nota de cada um a cada profundidade. */
function searchElements(game: ElementGame, depth: number, milliseconds: number): ElementCandidate[] {
  const position = positionOf(game);
  const past = new Set(game.positions.map(repetitionKey));
  const search = new Search(past, Date.now() + milliseconds);
  const quick = new Search(past, Infinity);

  const rooted = (move: Move) => {
    const next = play(position, move);
    return next && { move, next, scores: [-quick.score(next, 0, -Infinity, Infinity, 1)] };
  };
  const normal = pseudoMoves(position).flatMap((move) => rooted(move) ?? []);
  const powers = powerMoves(position)
    .flatMap((move) => rooted(move) ?? [])
    .sort((a, b) => b.scores[0] - a.scores[0]);
  const roots = [...normal, ...shortlist(powers)];

  try {
    for (let level = 2; level <= depth; level++) {
      roots.sort((a, b) => b.scores[b.scores.length - 1] - a.scores[a.scores.length - 1]);
      let best = -Infinity;
      const found = roots.map(({ next }) => {
        const score = -search.score(next, level - 1, -Infinity, -(best - MARGIN), 1);
        best = Math.max(best, score);
        return score;
      });
      // Só vale a profundidade que terminou: notas de profundidades diferentes não se comparam.
      roots.forEach((root, index) => root.scores.push(found[index]));
      if (best > MATE - 100) break;
    }
  } catch (error) {
    if (!(error instanceof OutOfTime)) throw error;
  }
  return roots.map(({ move, scores }) => {
    const input = describeMove(position, move);
    return { input, move: input.from + input.to + (input.promotion ?? ""), scores, line: [] };
  });
}

/** Os melhores poderes, sem encher a lista de versões quase iguais na mesma casa ou da mesma peça. */
function shortlist<T extends { move: Move }>(powers: readonly T[]) {
  const seen = new Map<number, number>();
  const kept: T[] = [];
  for (const power of powers) {
    const from = fromOf(power.move);
    const count = seen.get(from) ?? 0;
    if (count >= 2) continue;
    seen.set(from, count + 1);
    kept.push(power);
    if (kept.length === POWERS_AT_ROOT) break;
  }
  return kept;
}

/** Um poder não chama a atenção como um lance comum: só o xeque salta aos olhos. */
const NO_INSTINCT: Instinct = {
  capture: 0, recapture: 0, exposed: 0, rescue: 0, check: 0, castle: 0, develop: 0, pawn: 0, king: 0,
  earlyHeavy: 0, retreat: 0, center: 0, distance: 0,
};

/** O lance do adversário, com o jeito de jogar do nível dele. */
export function chooseElementMove(game: ElementGame, sight: Sight, milliseconds: number, random = Math.random): ElementMove {
  const found = searchElements(game, depthOf(sight), milliseconds);
  // Um poder precisa render tanto quanto o melhor lance comum. Quem é mais fraco se engana mais nessa conta.
  const best = Math.max(...found.filter(({ input }) => !input.element).map(finalScore));
  const candidates = found.filter((one) => !one.input.element || finalScore(one) >= best - WASTE / sight.grip);
  const fen = fenOf(positionOf(game));
  const last = game.moves.at(-1)?.to;
  const instincts = candidates.map(({ input, move }) =>
    input.element ? NO_INSTINCT : readInstincts(fen, [move], last)[0],
  );
  return candidates[chooseFrom(candidates, instincts, sight, random)].input;
}

/** O melhor lance que a busca encontra nesse tempo, para a dica. */
export function bestElementMove(game: ElementGame, depth: number, milliseconds: number): ElementMove {
  return searchElements(game, depth, milliseconds).reduce((a, b) => (finalScore(b) > finalScore(a) ? b : a)).input;
}

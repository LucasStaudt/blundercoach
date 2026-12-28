import { chooseFrom, depthOf, type Candidate, type Sight } from "../engine/sight";
import { readInstincts } from "../engine/instinct";
import type { ElementMove } from "./elements";
import { describeMove, positionOf, type ElementGame } from "./game";
import {
  applyCast,
  BISHOP,
  castsOf,
  fenOf,
  fromOf,
  hasMove,
  inCheck,
  isLost,
  isStill,
  KING,
  KNIGHT,
  nameOf,
  PAWN,
  play,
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
/** Quanto vale um ponto de energia guardado. Sem isso, o adversário soltaria o poder em qualquer lugar. */
const ENERGY_VALUE = 7;
/** Lances muito piores que o melhor não precisam de nota exata. */
const MARGIN = 500;
/** Quantas casas o adversário considera para o poder, e quantos lances depois de cada uma. */
const CASTS_AT_ROOT = 4;
const MOVES_PER_CAST = 7;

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
  const { board, turn, energy, embers, kings } = position;
  let score = (energy[0] - energy[1]) * ENERGY_VALUE;
  let heavy = 0;
  let bishops = 0;
  for (let square = 0; square < 64; square++) {
    const piece = board[square];
    if (piece === 0) continue;
    const kind = piece > 0 ? piece : -piece;
    if (kind === KING) continue;
    if (kind > PAWN) heavy += VALUES[kind];
    if (kind === BISHOP) bishops += piece > 0 ? 1 : -1;
    let worth = PLACES[kind][piece > 0 ? square : square ^ 56];
    // Uma peça parada não joga nem defende por um tempo.
    if (isStill(position, square)) worth -= VALUES[kind] * 0.06;
    score += piece > 0 ? worth : -worth;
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
  // Só dá para tirar uma peça do fogo por lance. As outras que estão em casas acesas devem queimar.
  let lost = 0;
  let most = 0;
  for (const { square } of embers) {
    const value = board[square] * turn > 0 ? VALUES[Math.abs(board[square])] : 0;
    lost += value;
    most = Math.max(most, value);
  }
  return score * turn + 10 - (lost - most) * 0.8 - most * 0.08;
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
    // Sem lances, ainda pode haver um poder que salve.
    if (hasMove(position)) return evaluate(position);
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

const finalScore = ({ scores }: Candidate) => scores[scores.length - 1];

interface ElementCandidate extends Candidate {
  input: ElementMove;
}

/** Todos os lances que valem a pena, com a nota de cada um a cada profundidade. */
export function searchElements(game: ElementGame, depth: number, milliseconds: number): ElementCandidate[] {
  const position = positionOf(game);
  const past = new Set(game.positions.map(repetitionKey));
  const search = new Search(past, Date.now() + milliseconds);
  const quick = new Search(past, Infinity);

  const from = (start: Position, cast?: string) =>
    pseudoMoves(start).flatMap((move) => {
      const next = play(start, move);
      return next ? [{ move, cast, next, scores: [-quick.score(next, 0, -Infinity, Infinity, 1)] }] : [];
    });
  const best = <T extends { scores: number[] }>(list: T[], count: number) =>
    list.sort((a, b) => b.scores[0] - a.scores[0]).slice(0, count);
  const casts = castsOf(position)
    .map((square) => from(applyCast(position, square), nameOf(square)))
    .filter((list) => list.length > 0)
    .map((list) => best(list, MOVES_PER_CAST))
    .sort((a, b) => b[0].scores[0] - a[0].scores[0])
    .slice(0, CASTS_AT_ROOT);
  const roots = [...from(position), ...casts.flat()];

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
  return roots.map(({ move, cast, scores }) => {
    const input: ElementMove = { ...describeMove(move), ...(cast && { cast }) };
    return { input, move: input.from + input.to + (input.promotion ?? ""), scores, line: [] };
  });
}

/** Soltar o poder chama a atenção quase como um xeque: quem joga assim gosta de usar. */
const CAST_CALLS = 0.7;

/** O lance do adversário, com o jeito de jogar do nível dele. */
export function chooseElementMove(game: ElementGame, sight: Sight, milliseconds: number, random = Math.random): ElementMove {
  const found = searchElements(game, depthOf(sight), milliseconds);
  // Um poder precisa render tanto quanto o melhor lance comum. Quem é mais fraco se engana mais nessa conta.
  const best = Math.max(...found.filter(({ input }) => !input.cast).map(finalScore));
  const candidates = found.filter(({ input, scores }) => !input.cast || scores[scores.length - 1] >= best - WASTE / sight.grip);
  const fen = fenOf(positionOf(game));
  const last = game.moves.at(-1)?.to;
  const instincts = candidates.map(({ input, move }) => {
    const [seen] = readInstincts(fen, [move], last);
    return input.cast ? { ...seen, check: seen.check + CAST_CALLS } : seen;
  });
  return candidates[chooseFrom(candidates, instincts, sight, random)].input;
}

/** O melhor lance que a busca encontra nesse tempo, para a dica. */
export function bestElementMove(game: ElementGame, depth: number, milliseconds: number): ElementMove {
  return searchElements(game, depth, milliseconds).reduce((a, b) => (finalScore(b) > finalScore(a) ? b : a)).input;
}

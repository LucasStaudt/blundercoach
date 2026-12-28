import { INSTINCTS, readInstincts, type Instinct } from "./instinct";

/**
 * Como o adversário escolhe um lance. Ele calcula até uma profundidade sorteada, e o instinto
 * puxa para os lances que uma pessoa acharia naturais.
 */
export interface Sight {
  /** O peso de parar em cada profundidade. O índice 0 é jogar só pelo instinto. */
  reach: readonly number[];
  /** Quanto cada peão de diferença na nota pesa na escolha. Alto quase sempre acha o melhor. */
  grip: number;
  instinct: Partial<Instinct>;
}

/** Um lance possível e a nota dele a cada profundidade: `scores[0]` é a profundidade 1. */
export interface Candidate {
  /** No formato do Stockfish, como "e2e4". */
  move: string;
  scores: readonly number[];
  /** Os lances que o Stockfish espera a partir daqui, começando por `move`, na maior profundidade. */
  line: readonly string[];
}

/** Nota de um mate. Os mates mais curtos valem mais. */
const MATE = 100_000;
/** Acima disso a vantagem já decide a partida, e as diferenças contam menos. */
const DECISIVE = 400;
const PAWN = 100;

/** Junta as linhas "info" do Stockfish, com MultiPV, em uma lista de lances. */
export function readCandidates(lines: readonly string[]): Candidate[] {
  const moves = new Map<string, { scores: number[]; line: string[] }>();
  for (const line of lines) {
    const match = /\bdepth (\d+) .*\bscore (cp|mate) (-?\d+) (?!lowerbound|upperbound).*\bpv (\S+.*)/.exec(line);
    if (!match) continue;
    const [, depth, kind, value, pv] = match;
    const plan = pv.trim().split(" ");
    const scores = moves.get(plan[0])?.scores ?? [];
    scores[Number(depth) - 1] = kind === "cp" ? Number(value) : mateScore(Number(value));
    moves.set(plan[0], { scores, line: plan });
  }
  return [...moves].map(([move, found]) => ({ move, ...found }));
}

function mateScore(inMoves: number) {
  return inMoves > 0 ? MATE - inMoves : -MATE - inMoves;
}

/** Até onde o Stockfish precisa calcular para este adversário. */
export function depthOf({ reach }: Sight) {
  return Math.max(reach.length - 1, 1);
}

/** Sorteia até onde ele calcula neste lance. */
export function drawDepth({ reach }: Sight, random: () => number) {
  return drawIndex(reach, random);
}

/** Sorteia um lance. `last` é a casa onde o outro lado acabou de chegar. */
export function chooseMove(
  fen: string,
  candidates: readonly Candidate[],
  sight: Sight,
  last?: string,
  random: () => number = Math.random,
): string {
  const instincts = readInstincts(fen, candidates.map(({ move }) => move), last);
  return candidates[chooseFrom(candidates, instincts, sight, random)].move;
}

/** O índice do lance sorteado, com o instinto de cada um já lido. */
export function chooseFrom(
  candidates: readonly Candidate[],
  instincts: readonly Instinct[],
  sight: Sight,
  random: () => number,
): number {
  return drawIndex(oddsAt(drawDepth(sight, random), candidates, instincts, sight), random);
}

/** A chance de cada lance ser o escolhido por quem joga assim, na ordem dos candidatos. */
export function moveOdds(fen: string, candidates: readonly Candidate[], sight: Sight, last?: string): number[] {
  const instincts = readInstincts(fen, candidates.map(({ move }) => move), last);
  const total = sight.reach.reduce((sum, weight) => sum + weight, 0);
  const odds = candidates.map(() => 0);
  sight.reach.forEach((weight, depth) => {
    if (weight === 0) return;
    const here = oddsAt(depth, candidates, instincts, sight);
    const sum = here.reduce((all, one) => all + one, 0);
    here.forEach((one, index) => (odds[index] += (weight / total) * (one / sum)));
  });
  return odds;
}

/** O peso de cada lance para quem calcula até esta profundidade. */
function oddsAt(depth: number, candidates: readonly Candidate[], instincts: readonly Instinct[], sight: Sight) {
  const appeal = candidates.map((candidate, index) => {
    const calculated = depth === 0 ? 0 : (soften(scoreAt(candidate, depth)) / PAWN) * sight.grip;
    return calculated + pull(instincts[index], sight.instinct);
  });
  const most = Math.max(...appeal);
  return appeal.map((value) => Math.exp(value - most));
}

function pull(found: Instinct, weights: Partial<Instinct>) {
  return INSTINCTS.reduce((sum, name) => sum + found[name] * (weights[name] ?? 0), 0);
}

function drawIndex(weights: readonly number[], random: () => number) {
  let ticket = random() * weights.reduce((sum, weight) => sum + weight, 0);
  return Math.max(weights.findIndex((weight) => (ticket -= weight) < 0), 0);
}

/** A nota nessa profundidade, ou a mais funda que houver antes dela. */
function scoreAt({ scores }: Candidate, depth: number) {
  for (let index = Math.min(depth, scores.length) - 1; index >= 0; index--) {
    if (scores[index] !== undefined) return scores[index];
  }
  return -MATE;
}

/** A nota na maior profundidade que o Stockfish alcançou. */
export function bestScore(candidate: Candidate) {
  return scoreAt(candidate, candidate.scores.length);
}

/** Encolhe as notas altas: com a partida ganha, uma peça a mais muda pouco. */
function soften(note: number) {
  return Math.asinh(note / DECISIVE) * DECISIVE;
}

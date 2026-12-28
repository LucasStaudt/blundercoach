import { createGame, parseEngineMove, playMove } from "../chess/game";
import { bestScore, chooseMove, moveOdds, type Candidate, type Sight } from "../engine/sight";
import type { Stockfish } from "../engine/stockfish";
import { winChance } from "../progress/marks";
import { LESSON_LOSS, studyMove } from "./analysis";
import type { FactKind } from "./facts";

/*
 * Como o treinador leva a partida até o ponto fraco da pessoa. Entre os lances que ele aceitaria
 * jogar, procura o que dá mais chance de ela cometer justamente aquele erro. Quem diz essa chance
 * é o mesmo modelo de gente que move os adversários, no nível dela.
 */

/** Quanto da chance de vencer o treinador aceita dar para fazer um teste. */
const COST: Record<FactKind, number> = {
  "missed-mate": 0.3,
  "missed-material": 0.3,
  "allowed-mate": 0.08,
  "loose-piece": 0.08,
  "bad-trade": 0.08,
  fork: 0.08,
  "lost-material": 0.08,
  "worse-position": 0,
};
/** Quanto um lance de abertura do treinador pode custar. */
const OPENING_COST = 0.03;
/** Quantos lances vale a pena olhar: os mais naturais e os melhores. */
const NATURAL = 8;
const STRONG = 4;
const LOOK_DEPTH = 6;
/** Abaixo disso a posição quase não puxa para o erro, e o lance natural serve. */
const WORTH_IT = 0.06;
/** A partir disso vale chamar de teste: passar já diz alguma coisa. */
const A_TEST = 0.2;
/** O ponto fraco seguinte conta menos que o anterior. */
const NEXT_SPOT = 0.6;
/** Respostas que quase ninguém daria não contam, e custam tempo para olhar. */
const UNLIKELY = 0.004;
/** Com a partida decidida, o teste não ensina. */
const DECIDED = 0.12;

export interface CoachMove {
  move: string;
  /** O que este lance testa, ou null quando é um lance comum. */
  testing: FactKind | null;
}

interface Steering {
  engine: Pick<Stockfish, "candidates">;
  fen: string;
  candidates: readonly Candidate[];
  /** Como o treinador joga e como a pessoa joga. */
  coach: Sight;
  person: Sight;
  /** Os pontos fracos a testar, do mais importante para o menos. */
  focus: readonly FactKind[];
  last?: string;
  /** No começo, o treinador não joga lances esquisitos: a pessoa aprende abertura com ele. */
  opening?: boolean;
  random?: () => number;
}

export async function chooseCoachMove(steering: Steering): Promise<CoachMove> {
  const { engine, fen, candidates, coach, person, focus, last, opening = false, random = Math.random } = steering;
  const best = Math.max(...candidates.map(bestScore));
  const chance = winChance(best);
  const sound = candidates.filter((candidate) => chance - winChance(bestScore(candidate)) <= OPENING_COST);
  const natural = { move: chooseMove(fen, opening ? sound : candidates, coach, last, random), testing: null };
  if (focus.length === 0) return natural;
  if (chance < DECIDED || chance > 1 - DECIDED) return natural;

  const odds = moveOdds(fen, candidates, coach, last);
  const cost = Math.max(...focus.map((kind) => COST[kind]));
  const fair = candidates
    .map((candidate, index) => ({ candidate, odds: odds[index], paid: chance - winChance(bestScore(candidate)) }))
    .filter(({ paid }) => paid <= cost);
  const looked = new Set([
    ...[...fair].sort((a, b) => b.odds - a.odds).slice(0, NATURAL),
    ...[...fair].sort((a, b) => a.paid - b.paid).slice(0, STRONG),
  ]);
  let chosen: CoachMove = natural;
  let highest = WORTH_IT;
  for (const { candidate, paid } of looked) {
    const next = playMove(createGame(fen), parseEngineMove(candidate.move))!;
    const replies = await engine.candidates(next.fen, LOOK_DEPTH);
    if (replies.length < 2) continue;
    const chances = slipChances(next.fen, replies, person, candidate.move.slice(2, 4));
    focus.forEach((kind, place) => {
      const slip = chances.get(kind) ?? 0;
      const worth = slip * NEXT_SPOT ** place;
      if (paid > COST[kind] || worth <= highest) return;
      highest = worth;
      chosen = { move: candidate.move, testing: slip >= A_TEST ? kind : null };
    });
  }
  return chosen;
}

/** A chance de uma pessoa que joga assim cometer cada tipo de erro na posição. */
function slipChances(fen: string, replies: readonly Candidate[], person: Sight, last?: string) {
  const odds = moveOdds(fen, replies, person, last);
  const best = winChance(Math.max(...replies.map(bestScore)));
  const chances = new Map<FactKind, number>();
  replies.forEach((reply, index) => {
    if (odds[index] < UNLIKELY || best - winChance(bestScore(reply)) < LESSON_LOSS) return;
    const study = studyMove(fen, 0, { ...parseEngineMove(reply.move), notation: "" }, replies);
    const kind = study?.mistake.fact.kind;
    if (kind) chances.set(kind, (chances.get(kind) ?? 0) + odds[index]);
  });
  return chances;
}

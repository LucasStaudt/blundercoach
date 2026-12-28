import { parseMatchup, type Matchup } from "./matchup";
import type { Color, Game, Outcome } from "../chess/game";
import { createGame, engineMoveOf, legalMoves, playMove } from "../chess/game";
import { isCount, isId, isRating, isTime } from "../progress/limits";
import type { Mistake } from "./analysis";
import { FACT_KINDS, type FactKind } from "./facts";

/*
 * O caderno do treinador: o que ele precisa lembrar com detalhe para ensinar esta pessoa. As
 * posições e os lances ficam só neste navegador, e nunca vão para a conta.
 */

/** Um erro guardado com a posição, para a pessoa tentar de novo outro dia. */
export interface Slip {
  /** A partida e o lance: o mesmo erro não entra duas vezes. */
  id: string;
  game: string;
  at: number;
  /** O dia em que volta. Veja `dayOf`. */
  due: number;
  /** Quantas vezes seguidas a pessoa acertou. */
  streak: number;
  mistake: Mistake;
}

/** Uma vez em que o treinador pôs a pessoa à prova em um ponto fraco. */
export interface Trial {
  at: number;
  kind: FactKind;
  passed: boolean;
}

/** O que a pessoa disse que aconteceu na cabeça dela na hora do erro. */
export const THOUGHTS = ["unseen", "misjudged", "plan", "rushed"] as const;
export type Thought = (typeof THOUGHTS)[number];

/** O começo de uma partida da própria pessoa, para saber como cada abertura vai com ela. */
export interface OwnGame {
  id: string;
  at: number;
  player: Color;
  outcome: Outcome;
  line: readonly string[];
}

/** O desafio de um dia. `right` fica null até a resposta. */
export interface Challenge {
  day: number;
  slips: readonly { id: string; right: boolean | null }[];
}

export interface RivalResult {
  matchup?: Matchup;
  pattern?: FactKind;
  corrected?: boolean;
  /** Referência ao caderno. Não duplica a posição nem prolonga sua retenção. */
  memory?: { id: string; solved: boolean };
  at: number;
  chapter: number;
  outcome: Outcome;
  focus: FactKind;
}

export interface Notebook {
  rivalry: readonly RivalResult[];
  badges: readonly FactKind[];
  daily: { date: string; scores: readonly boolean[] } | null;
  slips: readonly Slip[];
  trials: readonly Trial[];
  thoughts: readonly { at: number; thought: Thought }[];
  games: readonly OwnGame[];
  challenge: Challenge | null;
  /** Quantos desafios do dia já terminaram. */
  challenges: number;
}

export const EMPTY_NOTEBOOK: Notebook = {
  rivalry: [],
  badges: [],
  daily: null,
  slips: [],
  trials: [],
  thoughts: [],
  games: [],
  challenge: null,
  challenges: 0,
};

const DAY = 86_400_000;
/** Quantos dias esperar para a posição voltar, conforme os acertos seguidos. */
const WAITS = [1, 3, 7, 21, 60];
const MAX_SLIPS = 60;
const MAX_TRIALS = 100;
const MAX_THOUGHTS = 100;
const MAX_GAMES = 300;
/** Quantos lances do começo bastam para falar de abertura, contando os dois lados. */
const LINE_LENGTH = 16;
const CHALLENGE_SIZE = 3;
const MAX_GOOD = 40;
const LONGEST_FACT = 300;
const LONGEST_FEN = 100;
const MAX_PLY = 2000;
const LATEST_DAY = 100_000;

/** O número do dia no relógio da pessoa. Vira à meia-noite dela. */
export function dayOf(date: Date) {
  return Math.floor((date.getTime() - date.getTimezoneOffset() * 60_000) / DAY);
}

const trim = <T extends { at: number }>(list: readonly T[], most: number) =>
  [...list].sort((a, b) => a.at - b.at).slice(-most);

/** Quando não cabe mais, sai primeiro o que a pessoa já acertou mais vezes, e depois o mais velho. */
function trimSlips(slips: readonly Slip[]) {
  if (slips.length <= MAX_SLIPS) return slips;
  const kept = new Set([...slips].sort((a, b) => a.streak - b.streak || b.at - a.at).slice(0, MAX_SLIPS));
  return slips.filter((slip) => kept.has(slip));
}

export const slipId = (game: string, ply: number) => `${game} ${ply}`;

/** Guarda os erros de uma partida. Os que a pessoa acabou de rever só voltam a partir de amanhã. */
export function keepSlips(
  notebook: Notebook,
  game: string,
  mistakes: readonly Mistake[],
  now: Date,
  seen: boolean,
): Notebook {
  const known = new Set(notebook.slips.map(({ id }) => id));
  const fresh = mistakes
    .filter(({ ply }) => !known.has(slipId(game, ply)))
    .map((mistake): Slip => ({
      id: slipId(game, mistake.ply),
      game,
      at: now.getTime(),
      due: dayOf(now) + (seen ? 1 : 0),
      streak: 0,
      mistake: { ...mistake, good: mistake.good.slice(0, MAX_GOOD) },
    }));
  return fresh.length === 0 ? notebook : { ...notebook, slips: trimSlips([...notebook.slips, ...fresh]) };
}

export function solveMemory(book: Notebook, id: string): Notebook {
  if (!book.rivalry.some(r => r.memory?.id === id && !r.memory.solved)) return book;
  return {...book, rivalry: book.rivalry.map(r => r.memory?.id === id
    ? {...r, memory: {id, solved: true}} : r)};
}

/** Acertou de primeira: demora mais a voltar. Errou ou pediu ajuda: volta amanhã. */
export function answerSlip(notebook: Notebook, id: string, right: boolean, now: Date): Notebook {
  return {
    ...(right ? solveMemory(notebook, id) : notebook),
    slips: notebook.slips.map((slip) => {
      if (slip.id !== id) return slip;
      const streak = right ? slip.streak + 1 : 0;
      return { ...slip, streak, due: dayOf(now) + WAITS[Math.min(streak, WAITS.length - 1)] };
    }),
  };
}

export const answerMistake = (notebook: Notebook, game: string, ply: number, right: boolean, now: Date) =>
  answerSlip(notebook, slipId(game, ply), right, now);

/** O desafio de hoje, montado com o que está na hora de rever. Depois de montado, não muda até amanhã. */
export function todaysChallenge(notebook: Notebook, focus: FactKind | null, now: Date): Challenge | null {
  const day = dayOf(now);
  const known = new Set(notebook.slips.map(({ id }) => id));
  const current = notebook.challenge;
  if (current?.day === day && current.slips.every(({ id, right }) => right !== null || known.has(id))) return current;
  const due = notebook.slips
    .filter((slip) => slip.due <= day)
    .sort(
      (a, b) =>
        Number(b.mistake.fact.kind === focus) - Number(a.mistake.fact.kind === focus) || a.due - b.due || a.at - b.at,
    );
  // Uma posição de cada partida, e só depois outras da mesma.
  const first = due.filter((slip, index) => due.findIndex(({ game }) => game === slip.game) === index);
  const chosen = [...first, ...due.filter((slip) => !first.includes(slip))].slice(0, CHALLENGE_SIZE);
  return chosen.length === 0 ? null : { day, slips: chosen.map(({ id }) => ({ id, right: null })) };
}

export function answerChallenge(
  notebook: Notebook,
  challenge: Challenge,
  id: string,
  right: boolean,
  now: Date,
): Notebook {
  if (challenge.slips.find((slip) => slip.id === id)?.right !== null) return notebook;
  const slips = challenge.slips.map((slip) => (slip.id === id ? { id, right } : slip));
  const done = slips.every((slip) => slip.right !== null);
  return {
    ...answerSlip(notebook, id, right, now),
    challenge: { day: challenge.day, slips },
    challenges: notebook.challenges + (done ? 1 : 0),
  };
}

export function keepTrials(notebook: Notebook, trials: readonly Trial[]): Notebook {
  return { ...notebook, trials: trim([...notebook.trials, ...trials], MAX_TRIALS) };
}

export function keepThought(notebook: Notebook, thought: Thought, at: number): Notebook {
  return { ...notebook, thoughts: trim([...notebook.thoughts, { at, thought }], MAX_THOUGHTS) };
}

export function keepOwnGames(notebook: Notebook, games: readonly OwnGame[]): Notebook {
  const all = new Map([...games, ...notebook.games].map((game) => [game.id, game]));
  return { ...notebook, games: trim([...all.values()], MAX_GAMES) };
}

export function ownGame(id: string, game: Game, player: Color, outcome: Outcome, at: number): OwnGame {
  return { id, at, player, outcome, line: game.moves.slice(0, LINE_LENGTH).map(({ notation }) => notation) };
}

/** Com poucas respostas, dizer o que é mais comum seria chute. */
const THOUGHTS_TO_TELL = 4;

/** O que mais passa pela cabeça da pessoa quando ela erra, ou null se ainda não dá para dizer. */
export function usualThought({ thoughts }: Notebook): { thought: Thought; times: number; of: number } | null {
  if (thoughts.length < THOUGHTS_TO_TELL) return null;
  const recent = thoughts.slice(-20);
  const [top, second] = THOUGHTS.map((thought) => ({
    thought,
    times: recent.filter((one) => one.thought === thought).length,
    of: recent.length,
  })).sort((a, b) => b.times - a.times);
  return top.times > second.times ? top : null;
}

/** Lê o que foi salvo, sem dar nada como certo. */
export function parseNotebook(text: string | null): Notebook {
  try {
    const saved = JSON.parse(text ?? "null") as Partial<Notebook> | null;
    if (!saved) return EMPTY_NOTEBOOK;
    const list = <T,>(value: readonly T[] | undefined): readonly T[] => (Array.isArray(value) ? value : []);
    const { challenge } = saved;
    return {
      rivalry: trim(list(saved.rivalry).filter(r => isTime(r?.at) && isCount(r.chapter, 100)
        && ["win","loss","draw"].includes(r.outcome) && FACT_KINDS.includes(r.focus)), 100).map(({at,chapter,outcome,focus,memory,matchup}) => ({
        ...(parseMatchup(matchup) && {matchup:parseMatchup(matchup)}),
        at, chapter, outcome, focus,
        ...(isId(memory?.id) && typeof memory?.solved === "boolean"
          ? {memory: {id: memory.id, solved: memory.solved}} : {}),
      })),
      badges: FACT_KINDS.filter(kind => list(saved.badges).includes(kind)),
      daily: saved.daily && typeof saved.daily.date === "string" && Array.isArray(saved.daily.scores)
        && saved.daily.scores.length <= 5 && saved.daily.scores.every(s => typeof s === "boolean") ? saved.daily : null,
      slips: trimSlips(list(saved.slips).filter(isSlip)),
      trials: trim(
        list(saved.trials).filter(
          (trial) => isTime(trial?.at) && FACT_KINDS.includes(trial.kind) && typeof trial.passed === "boolean",
        ),
        MAX_TRIALS,
      ),
      thoughts: trim(
        list(saved.thoughts).filter((one) => isTime(one?.at) && THOUGHTS.includes(one.thought)),
        MAX_THOUGHTS,
      ),
      games: trim(list(saved.games).filter(isOwnGame), MAX_GAMES),
      challenge:
        challenge &&
        isCount(challenge.day, LATEST_DAY) &&
        Array.isArray(challenge.slips) &&
        challenge.slips.length > 0 &&
        challenge.slips.length <= CHALLENGE_SIZE &&
        challenge.slips.every((slip) => isId(slip?.id) && (slip.right === null || typeof slip.right === "boolean"))
          ? challenge
          : null,
      challenges: isCount(saved.challenges, LATEST_DAY) ? saved.challenges : 0,
    };
  } catch {
    return EMPTY_NOTEBOOK;
  }
}

function isOwnGame(game: OwnGame) {
  return (
    isId(game?.id) &&
    isTime(game.at) &&
    ["white", "black"].includes(game.player) &&
    ["win", "loss", "draw"].includes(game.outcome) &&
    Array.isArray(game.line) &&
    game.line.length <= LINE_LENGTH &&
    game.line.every((move) => typeof move === "string" && move.length <= 10)
  );
}

/** A posição precisa existir, e o lance jogado e os bons precisam ser possíveis nela. */
function isSlip(slip: Slip) {
  const { id, game, at, due, streak, mistake } = slip ?? {};
  if (!isId(id) || !isId(game) || !isTime(at) || !isCount(due, LATEST_DAY) || !isCount(streak, 1000)) return false;
  if (typeof mistake?.fen !== "string" || mistake.fen.length > LONGEST_FEN) return false;
  if (!isCount(mistake.ply, MAX_PLY) || !isRating(mistake.difficulty)) return false;
  if (!Array.isArray(mistake.good) || mistake.good.length === 0 || mistake.good.length > MAX_GOOD) return false;
  if (!FACT_KINDS.includes(mistake.fact?.kind) || JSON.stringify(mistake.fact).length > LONGEST_FACT) return false;
  try {
    const position = createGame(mistake.fen);
    const moves = legalMoves(position);
    const legal = new Set(moves.map(engineMoveOf));
    const { from, to, notation } = mistake.played;
    return (
      mistake.good.every((move) => legal.has(move)) &&
      moves.some(
        (move) => move.from === from && move.to === to && playMove(position, move)?.moves[0].notation === notation,
      )
    );
  } catch {
    return false;
  }
}

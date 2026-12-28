import type { Color } from "../chess/game";
import { isCount, isTime } from "../progress/limits";
import { commonMoves, type Book } from "./book";
import type { Tally } from "./own";

/** O que a pessoa quer treinar: o primeiro lance e de que lado ela joga. */
export interface Course {
  id: string;
  side: Color;
  first: string;
  name: string;
  /** Treino de uma linha só. Os lances vão até o do treinador, na vez da pessoa. */
  line?: readonly string[];
}

export const COURSES: readonly Course[] = [
  { id: "e4", side: "white", first: "e4", name: "I open with e4" },
  { id: "d4", side: "white", first: "d4", name: "I open with d4" },
  { id: "c4", side: "white", first: "c4", name: "I open with c4" },
  { id: "Nf3", side: "white", first: "Nf3", name: "I open with Nf3" },
  { id: "vs-e4", side: "black", first: "e4", name: "Facing e4" },
  { id: "vs-d4", side: "black", first: "d4", name: "Facing d4" },
];

/** O que cabe em uma resposta salva. O treino para bem antes disso. */
const LONGEST_PATH = 200;
const LONGEST_MOVE = 10;
const MAX_STREAK = 10_000;

/** A última resposta da pessoa a uma posição. */
export interface OpeningAnswer {
  /** Os lances até a vez dela, separados por espaço. */
  path: string;
  move: string;
  /** Quantas vezes seguidas ela acertou de primeira. Zero quando errou. */
  streak: number;
  at: number;
}

export interface Question {
  path: readonly string[];
  /** A pessoa já respondeu esta posição antes. */
  review: boolean;
}

const DAY = 86_400_000;
/** Quanto esperar para perguntar de novo, conforme os acertos seguidos. O erro volta já na próxima rodada. */
const WAITS = [1, DAY, 3 * DAY, 7 * DAY, 21 * DAY, 60 * DAY];
/** Quantos lances o treinador tenta em cada posição: muitos no começo, menos lá na frente. */
const BREADTH = [8, 5, 3];
const MAX_ANSWERS = 600;

/** Os lances desta resposta pertencem a este treino? */
export function belongsTo({ path }: OpeningAnswer, { side, first, line = [] }: Course) {
  const moves = path.split(" ");
  if (!line.every((move, index) => moves[index] === move)) return false;
  return moves[0] === first && moves.length % 2 === (side === "white" ? 0 : 1);
}

function isDue({ streak, at }: OpeningAnswer, now: number) {
  return now - at >= WAITS[Math.min(streak, WAITS.length - 1)];
}

/**
 * A próxima posição do treino. Primeiro vem o que está na hora de rever. Depois o treinador volta
 * ao começo e tenta cada lance conhecido, e só então segue adiante pelas respostas da pessoa.
 * O que ela responde nesta rodada só volta em outra. `own` diz como foi cada resposta nas partidas
 * dela: as que mais aparecem e mais dão derrota vêm primeiro.
 */
export function nextQuestion(
  book: Book,
  answers: readonly OpeningAnswer[],
  course: Course,
  roundStart: number,
  own: (path: readonly string[]) => ReadonlyMap<string, Tally> = () => NOTHING,
): Question | null {
  const mine = answers.filter((answer) => belongsTo(answer, course));
  const [due] = mine.filter((answer) => isDue(answer, roundStart)).sort((a, b) => a.at - b.at);
  if (due) return { path: due.path.split(" "), review: true };

  const known = new Map(mine.map((answer) => [answer.path, answer]));
  let level: string[][] = course.line
    ? [course.line.slice(0, -1)]
    : course.side === "white" ? [[course.first]] : [[]];
  for (let depth = 0; level.length > 0; depth++) {
    const deeper: string[][] = [];
    for (const before of level) {
      const replies =
        course.line && depth === 0
          ? course.line.slice(-1)
          : before.length === 0
            ? [course.first]
            : troubleFirst(commonMoves(book, before), own(before)).slice(0, BREADTH[Math.min(depth, BREADTH.length - 1)]);
      for (const reply of replies) {
        const path = [...before, reply];
        const answer = known.get(path.join(" "));
        if (!answer) return { path, review: false };
        if (answer.streak > 0) deeper.push([...path, answer.move]);
      }
    }
    level = deeper;
  }
  return null;
}

const NOTHING: ReadonlyMap<string, Tally> = new Map();

/** Uma derrota pesa como duas partidas a mais. Sem partidas da pessoa, a ordem é a mais comum. */
function troubleFirst(moves: readonly string[], own: ReadonlyMap<string, Tally>) {
  const trouble = (move: string) => {
    const { games, wins, draws } = own.get(move) ?? { games: 0, wins: 0, draws: 0 };
    return games + 2 * (games - wins - draws);
  };
  return [...moves].sort((a, b) => trouble(b) - trouble(a));
}

export function recordOpening(
  answers: readonly OpeningAnswer[],
  path: readonly string[],
  move: string,
  right: boolean,
  at: number,
): OpeningAnswer[] {
  const key = path.join(" ");
  const before = answers.find((answer) => answer.path === key);
  const streak = right ? (before?.streak ?? 0) + 1 : 0;
  return trimAnswers([...answers.filter((answer) => answer.path !== key), { path: key, move, streak, at }]);
}

function trimAnswers(answers: readonly OpeningAnswer[]) {
  return [...answers].sort((a, b) => a.at - b.at).slice(-MAX_ANSWERS);
}

/** Junta dois aparelhos: para cada posição, vale a resposta mais nova. */
export function mergeAnswers(a: readonly OpeningAnswer[], b: readonly OpeningAnswer[]) {
  const newest = new Map<string, OpeningAnswer>();
  for (const answer of [...a, ...b]) {
    if (answer.at >= (newest.get(answer.path)?.at ?? -Infinity)) newest.set(answer.path, answer);
  }
  return trimAnswers([...newest.values()]);
}

/** Lê o que foi salvo, sem dar nada como certo. */
export function parseAnswers(saved: unknown): OpeningAnswer[] {
  if (!Array.isArray(saved)) return [];
  return trimAnswers(
    (saved as OpeningAnswer[])
      .filter(
        (answer) =>
          typeof answer?.path === "string" &&
          answer.path.length <= LONGEST_PATH &&
          typeof answer.move === "string" &&
          answer.move.length <= LONGEST_MOVE &&
          isCount(answer.streak, MAX_STREAK) &&
          isTime(answer.at),
      )
      .map(({ path, move, streak, at }) => ({ path, move, streak, at })),
  );
}

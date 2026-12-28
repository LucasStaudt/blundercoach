import type { Color, Game } from "../chess/game";
import { scorePositions } from "../engine/scoring";
import type { Stockfish } from "../engine/stockfish";
import type { Candidate } from "../engine/sight";
import { measureForm } from "../progress/form";
import { countSeriousMistakes, winChance } from "../progress/marks";
import { describeMistake, type Fact } from "./facts";

export interface Mistake {
  /** Quantos lances já tinham sido feitos, contando os dois lados. */
  ply: number;
  /** A posição antes do erro. */
  fen: string;
  played: { from: string; to: string; notation: string };
  fact: Fact;
  /** Lances quase tão bons quanto o melhor. O melhor vem primeiro. */
  good: readonly string[];
  /** Rating estimado de quem acharia o lance bom metade das vezes. */
  difficulty: number;
}

export const SCAN_DEPTH = 12;
const DETAIL_DEPTH = 12;
/** Quanto da chance de vencer um lance precisa jogar fora para virar lição. */
export const LESSON_LOSS = 0.1;
/** Diferença que ainda conta como lance bom na nova tentativa. */
const GOOD_LOSS = 0.04;
/** Erros que só aparecem mais fundo do que isso ensinam pouco a este público. */
const TEACHABLE_DEPTH = 7;
export const LESSONS = 3;
/**
 * Dificuldade de achar um lance bom, em rating. Sobe com o quanto é preciso ver à frente e com
 * a falta de alternativas boas. É uma estimativa nossa, ainda sem medir com pessoas.
 */
const EASIEST = 700;
const PER_DEPTH = 100;
const PER_MISSING_CHOICE = 50;
const MANY_CHOICES = 8;

interface Slip {
  ply: number;
  loss: number;
}

/** Os lances de quem se avalia que mais jogaram fora, do pior para o menos ruim. */
export function findSlips(scores: readonly number[], movesFirst: boolean): Slip[] {
  const slips: Slip[] = [];
  for (let ply = movesFirst ? 0 : 1; ply + 1 < scores.length; ply += 2) {
    const loss = winChance(scores[ply]) - winChance(scores[ply + 1]);
    if (loss >= LESSON_LOSS) slips.push({ ply, loss });
  }
  return slips.sort((a, b) => b.loss - a.loss);
}

/** O que o treinador tira de uma partida. */
export interface Reading {
  /** Até três lições, na ordem em que aconteceram. */
  mistakes: Mistake[];
  form: ReturnType<typeof measureForm>;
  /** Quantos erros graves houve na partida toda. */
  serious: number;
}

export async function findLessons(
  engine: Stockfish,
  game: Game,
  player: Color,
  onProgress?: (share: number) => void,
  onScored?: (positions: Awaited<ReturnType<typeof scorePositions>>) => void,
): Promise<Reading> {
  const scored = await scorePositions(engine, game, player, SCAN_DEPTH, (done, total) =>
    onProgress?.((done / total) * 0.9),
  );
  onScored?.(scored);
  const movesFirst = scored[0].fen.split(" ")[1] === player[0];
  const scores = scored.map(({ score }) => score);
  const slips = findSlips(scores, movesFirst);
  const easy: Mistake[] = [];
  const hard: Mistake[] = [];
  for (const { ply } of slips) {
    if (easy.length === LESSONS) break;
    const candidates = await engine.candidates(scored[ply].fen, DETAIL_DEPTH);
    const lesson = studyMove(scored[ply].fen, ply, game.moves[ply], candidates, scored[ply + 1]);
    if (!lesson) continue;
    (lesson.teachable ? easy : hard).push(lesson.mistake);
  }
  onProgress?.(1);
  return {
    mistakes: [...easy, ...hard].slice(0, LESSONS).sort((a, b) => a.ply - b.ply),
    form: measureForm(scores, movesFirst),
    serious: countSeriousMistakes(scores, movesFirst),
  };
}

/** Um lance olhado de perto. */
export interface Study {
  mistake: Mistake;
  /** Se dá para ver o erro sem calcular fundo demais para este público. */
  teachable: boolean;
  /** Quanto da chance de vencer o lance jogou fora. */
  loss: number;
  /** A resposta que mostra o erro, como "e5d4". Null quando o lance acaba a partida. */
  reply: string | null;
}

/**
 * Compara o lance jogado com os outros da posição, ou devolve null se ele era bom. `after` é o que
 * se sabe da posição depois dele, do lado de quem jogou. Sem isso, vale o que os candidatos dizem.
 */
export function studyMove(
  fen: string,
  ply: number,
  { from, to, promotion = "", notation }: { from: string; to: string; promotion?: string; notation: string },
  candidates: readonly Candidate[],
  after?: { score: number; line: readonly string[] },
): Study | null {
  const played = `${from}${to}${promotion}`;
  const last = (candidate: Candidate) => candidate.scores.at(-1) ?? 0;
  const ranked = [...candidates].sort((a, b) => last(b) - last(a));
  const mine = ranked.find(({ move }) => move === played);
  if (!mine) return null;
  const best = ranked[0];
  const isGood = (candidate: Candidate) =>
    winChance(last(best)) - winChance(last(candidate)) <= GOOD_LOSS;
  // Olhando com mais cuidado, o lance era bom.
  if (isGood(mine)) return null;

  const gap = (depth: number) =>
    winChance(best.scores[depth - 1] ?? last(best)) - winChance(mine.scores[depth - 1] ?? last(mine));
  // O primeiro momento em que se vê o erro e ele não some mais.
  let seen = best.scores.length;
  while (seen > 1 && gap(seen - 1) >= LESSON_LOSS / 2) seen--;
  const good = ranked.filter(isGood).map(({ move }) => move);
  const replyLine = after?.line ?? mine.line.slice(1);
  return {
    reply: replyLine[0] ?? null,
    loss: winChance(last(best)) - winChance(last(mine)),
    teachable: gap(TEACHABLE_DEPTH) >= LESSON_LOSS / 2,
    mistake: {
      ply,
      fen,
      played: { from, to, notation },
      difficulty:
        EASIEST + PER_DEPTH * (seen - 1) + PER_MISSING_CHOICE * Math.max(MANY_CHOICES - good.length, 0),
      good,
      fact: describeMistake({
        fen,
        played,
        before: last(best),
        after: after?.score ?? last(mine),
        bestLine: best.line,
        replyLine,
      }),
    },
  };
}

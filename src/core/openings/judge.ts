import { describeMistake, type Fact } from "../coach/facts";
import type { Candidate } from "../engine/sight";
import { winChance } from "../progress/marks";

/** Quanto da chance de vencer um lance pode custar. Lances de aberturas conhecidas têm mais folga. */
const SOUND_LOSS = 0.03;
const KNOWN_LOSS = 0.1;

export type Verdict = { right: true } | { right: false; fact: Fact };

const final = ({ scores }: Candidate) => scores.at(-1) ?? 0;

export function bestOf(candidates: readonly Candidate[]) {
  return candidates.reduce((best, candidate) => (final(candidate) > final(best) ? candidate : best));
}

/** O lance serve para a abertura? Se não, diz o que acontece depois dele. */
export function judge(fen: string, candidates: readonly Candidate[], move: string, known: boolean): Verdict {
  const best = bestOf(candidates);
  const mine = candidates.find((candidate) => candidate.move === move);
  if (!mine) throw new Error("O lance não foi analisado.");
  const loss = winChance(final(best)) - winChance(final(mine));
  if (loss <= (known ? KNOWN_LOSS : SOUND_LOSS)) return { right: true };
  return {
    right: false,
    fact: describeMistake({
      fen,
      played: move,
      before: final(best),
      after: final(mine),
      bestLine: best.line,
      replyLine: mine.line.slice(1),
    }),
  };
}

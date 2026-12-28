"use client";

import { PieceIcon } from "@/components/board/PieceIcon";
import { useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { levelOf, POINTS } from "@/core/progress/level";

const WAYS = [
  { name: "Finish a rated game", points: `${POINTS.game}` },
  { name: "Draw or win it", points: `+${POINTS.draw} or +${POINTS.win}` },
  { name: "Win a pawn in Play (3 per opponent)", points: `${POINTS.mark}` },
  { name: "Find your coach's move on the first try", points: `${POINTS.exercise}` },
  { name: "Remember an opening move", points: `${POINTS.opening}` },
  { name: "Get a tactics position right", points: `${POINTS.tactic}` },
  { name: "Win a famous position without help", points: `${POINTS.famous}` },
  { name: "Win a new Road To GM duel", points: `${POINTS.duel}` },
];

/** O nível geral, que junta todos os modos e nunca cai. */
export function LevelCard() {
  const progress = useProgress();
  if (!progress) return <Panel className="min-h-40 p-5">{null}</Panel>;
  const { number, rank, done, size } = levelOf(progress.points);
  return (
    <Panel className="p-5">
      <div className="flex items-center gap-4">
        <PieceIcon piece={rank.piece} className="size-20 shrink-0 border-2 border-ink bg-gold p-1" />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-2xl">
            Level {number} · {rank.name}
          </h2>
          <div
            role="progressbar"
            aria-label="Points in this level"
            aria-valuenow={done}
            aria-valuemin={0}
            aria-valuemax={size}
            className="mt-2 h-5 border-2 border-ink bg-board-light"
          >
            <div className="h-full bg-sun" style={{ width: `${(done / size) * 100}%` }} />
          </div>
          <p className="mt-1 text-base">
            {size - done} points to level {number + 1}
          </p>
        </div>
      </div>
      <p className="mt-4">Everything you do here counts, and your level never goes down.</p>
      <details className="mt-2">
        <summary className="cursor-pointer font-bold">How to earn points</summary>
        <dl className="mt-2 border-2 border-ink">
          {WAYS.map(({ name, points }) => (
            <div key={name} className="flex justify-between gap-3 px-3 py-1 even:bg-board-light">
              <dt>{name}</dt>
              <dd className="shrink-0 font-bold">{points}</dd>
            </div>
          ))}
        </dl>
      </details>
    </Panel>
  );
}

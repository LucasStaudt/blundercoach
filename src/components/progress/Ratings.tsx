"use client";

import { PieceIcon } from "@/components/board/PieceIcon";
import { useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { MODES } from "@/config/navigation";
import { ratingsOf } from "@/core/progress/ratings";

/** O rating de cada modo lado a lado. Cada um leva ao gráfico dele, mais abaixo. */
export function Ratings() {
  const progress = useProgress();
  if (!progress) return <Panel className="min-h-40 p-5">{null}</Panel>;
  const ratings = ratingsOf(progress);
  return (
    <Panel className="p-5">
      <h2 className="font-display text-2xl">Your ratings</h2>
      <p className="mt-1">One for each mode, because each one asks for something different.</p>
      <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {MODES.map(({ href, name, piece }) => (
          <li key={href} className="max-sm:first:col-span-2">
            <a href={href.replace("/", "#")} className="option flex h-full flex-col justify-between p-3 leading-tight">
              <span className="flex items-center gap-1.5 text-base font-bold">
                <PieceIcon piece={piece} className="size-6 shrink-0" />
                {name}
              </span>
              {ratings[href] === null ? (
                <span className="mt-2 block text-base text-ink-soft">Not yet</span>
              ) : (
                <strong className="mt-1 block font-display text-3xl tabular-nums">{Math.round(ratings[href])}</strong>
              )}
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-base text-ink-soft">The Road To GM rating is your hero&apos;s, so it&apos;s part of the story.</p>
    </Panel>
  );
}

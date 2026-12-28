"use client";

import Link from "next/link";
import { BoardPreview } from "@/components/board/BoardPreview";
import { useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import type { FamousResult } from "@/core/tactics/record";
import type { FamousId } from "@/core/tactics/famous";

const LABELS: Record<FamousResult["best"], string> = {
  none: "Not won yet",
  helped: "Won with help",
  alone: "Won on your own",
};

export interface FamousCard {
  id: FamousId;
  title: string;
  winner: string;
  loser: string;
  when: string;
  /** As peças no ponto em que a pessoa assume, e de que lado. */
  position: string;
  side: string;
}

export function FamousList({ cards }: { cards: readonly FamousCard[] }) {
  const results = useProgress()?.tactics.famous ?? [];
  return (
    <ul className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map(({ id, title, winner, loser, when, position, side }) => {
        const result = results.find((one) => one.id === id);
        return (
          <li key={id} className="flex">
            <Panel className="relative flex w-full flex-col p-4 transition-transform hover:-translate-y-1 motion-reduce:transition-none">
              <BoardPreview position={position} label={`The position in ${title}`} />
              <h2 className="mt-3 font-display text-xl leading-tight">
                <Link href={`/tactics/famous/${id}`} className="after:absolute after:inset-0">
                  {title}
                </Link>
              </h2>
              <p className="mt-1 leading-snug">
                {winner} against {loser}
              </p>
              <p className="text-base text-ink-soft">
                {when}. You play {side}.
              </p>
              {result && (
                <p className="mt-auto pt-2">
                  <span className={`rounded-md px-2 text-base font-bold ${result.best === "none" ? "bg-stone-100" : "bg-amberlight"}`}>
                    {LABELS[result.best]}
                  </span>
                </p>
              )}
            </Panel>
          </li>
        );
      })}
    </ul>
  );
}

"use client";

import Link from "next/link";
import { useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { owns, SETS } from "@/core/skins/skins";
import { SkinIcon } from "./SkinShape";

/** Os reis de todos os conjuntos, como resumo da coleção no perfil. */
export function SetsCard() {
  const progress = useProgress();
  if (!progress) return <Panel className="min-h-40 p-5">{null}</Panel>;
  const owned = SETS.filter((set) => owns(progress, set));
  return (
    <Panel id="pieces" className="p-5">
      <h2 className="font-display text-2xl">Piece sets</h2>
      <p className="mt-1">
        You have {owned.length} of {SETS.length}.{" "}
        <Link href="/pieces" className="font-bold underline">
          See them all
        </Link>
      </p>
      <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-8">
        {SETS.map((set) => {
          const mine = owned.includes(set);
          return (
            <li key={set.id} className={`border-2 border-ink ${mine ? "bg-gold" : "bg-board-light"}`}>
              <SkinIcon set={set.id} piece="k" className={`w-full p-1 ${mine ? "" : "opacity-40 grayscale"}`} />
              <span className="sr-only">
                {set.name}, {mine ? "yours" : "locked"}
              </span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

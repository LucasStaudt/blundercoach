"use client";

import Link from "next/link";
import { useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { BADGES, closest } from "@/core/badges/badges";
import { BadgePin } from "./BadgePin";

const SHOWN = 5;

/** Os badges mais novos, como resumo no perfil. */
export function BadgesCard() {
  const progress = useProgress();
  if (!progress) return <Panel className="min-h-40 p-5">{null}</Panel>;
  const { earned } = progress.badges;
  const mine = BADGES.filter(({ id }) => earned[id] !== undefined).sort((a, b) => earned[b.id]! - earned[a.id]!);
  const next = closest(progress);
  return (
    <Panel id="badges" className="p-5">
      <h2 className="font-display text-2xl">Badges</h2>
      <p className="mt-1">
        You have {mine.length} of {BADGES.length}.{" "}
        <Link href="/achievements" className="font-bold underline">
          See them all
        </Link>
      </p>
      {mine.length > 0 && (
        <ul className="mt-3 grid grid-cols-5 gap-2">
          {mine.slice(0, SHOWN).map(({ id, name }) => (
            <li key={id}>
              <BadgePin id={id} className="w-full" />
              <span className="sr-only">{name}</span>
            </li>
          ))}
        </ul>
      )}
      {next && (
        <p className="mt-3 leading-snug">
          Next: <strong>{next.name}</strong>. {next.how}.
        </p>
      )}
    </Panel>
  );
}

"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { TrailIcon } from "@/components/ui/TrailIcon";
import { savedRival, savedTraining } from "@/components/coach/savedTraining";
import { useChallengeLeft } from "@/components/coach/TodayCard";
import { playMatch } from "@/components/play/savedMatch";
import { useProgress } from "@/components/play/useProgress";
import { powersMatch } from "@/components/powers/savedPowers";
import { newSets } from "@/core/skins/skins";
import { nextDuel } from "@/core/road/road";
import { STORY } from "@/core/road/story";

/** Para quem volta ao site: o que ficou pela metade. Na primeira visita não aparece nada. */
export function PickUp({ children }: { children: ReactNode }) {
  const progress = useProgress();
  const road = progress?.road;
  const sets = progress ? newSets(progress) : [];
  const match = playMatch.useSaved();
  const powers = powersMatch.useSaved();
  const duel = road?.hero && nextDuel(road);
  const challenge = useChallengeLeft();
  const rival = savedRival.useSaved();
  const lesson = savedTraining.useSaved();
  const items = [
    challenge &&
      challenge.left > 0 && {
        href: "/coach/today",
        title: "Today's challenge",
        text: challenge.of === 1 ? "One position from your games" : `${challenge.of} positions from your games`,
      },
    rival && { href: "/road-to-gm/nemesis", title: "Finish your duel", text: "Victor is waiting" },
    lesson && { href: "/coach/game", title: "Finish your lesson", text: "With your coach" },
    match && { href: "/play", title: "Finish your game", text: `Against ${match.level.name}` },
    powers && { href: "/powers", title: "Finish your Powers game", text: `Against ${powers.level.name}` },
    duel && { href: "/road-to-gm/town", title: `Continue as ${road.hero!.name}`, text: `Next: ${STORY[duel].title}` },
    sets.length > 0 && {
      href: "/pieces",
      title: sets.length === 1 ? "You have a new piece set" : `You have ${sets.length} new piece sets`,
      text: sets.map(({ name }) => name).join(", "),
    },
  ].filter((item) => item !== null && item !== undefined && item !== false);
  const shortcuts = (group: typeof items, label: string) => group.length > 0 && (
    <ul aria-label={label} className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,17rem),1fr))] gap-2 sm:gap-3">
      {group.map(({ href, title, text }) => (
        <li key={href}>
          <Link
            href={href}
            className="flex h-full items-center gap-3 rounded-xl bg-harbor px-4 py-2 leading-tight text-white hover:bg-[#1e4443]"
          >
            <span className="min-w-0 flex-1">
              <strong className="block font-display text-base">{title}</strong>
              <span className="text-sm text-stone-300">{text}</span>
            </span>
            <TrailIcon name="forward" className="size-5 shrink-0 text-amberlight" />
          </Link>
        </li>
      ))}
    </ul>
  );
  return <>
    {shortcuts(items.slice(0, 2), "Pick up where you left off")}
    {children}
    {shortcuts(items.slice(2), "More shortcuts")}
  </>;
}

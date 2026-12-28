"use client";

import Link from "next/link";
import { savedRival, savedTraining } from "@/components/coach/savedTraining";
import { useChallengeLeft } from "@/components/coach/TodayCard";
import { playMatch } from "@/components/play/savedMatch";
import { useProgress } from "@/components/play/useProgress";
import { powersMatch } from "@/components/powers/savedPowers";
import { newSets } from "@/core/skins/skins";
import { nextDuel } from "@/core/road/road";
import { STORY } from "@/core/road/story";

/** Para quem volta ao site: o que ficou pela metade. Na primeira visita não aparece nada. */
export function PickUp() {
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
  if (items.length === 0) return null;
  return (
    <ul aria-label="Pick up where you left off" className="mt-5 flex flex-wrap gap-3">
      {items.map(({ href, title, text }) => (
        <li key={href}>
          <Link href={href} className="block border-4 border-ink bg-gold px-4 py-2 leading-tight hover:bg-paper">
            <strong className="block font-display text-lg font-normal">{title}</strong>
            <span className="text-base">{text}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

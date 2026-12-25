"use client";

import Link from "next/link";
import { useSavedMatch } from "@/components/play/savedMatch";
import { useProgress } from "@/components/play/useProgress";
import { nextDuel } from "@/core/road/road";
import { STORY } from "@/core/road/story";

/** Para quem volta ao site: o que ficou pela metade. Na primeira visita não aparece nada. */
export function PickUp() {
  const road = useProgress()?.road;
  const match = useSavedMatch();
  const duel = road?.hero && nextDuel(road);
  const items = [
    match && { href: "/play", title: "Finish your game", text: `Against ${match.level.name}` },
    duel && { href: "/road-to-gm/town", title: `Continue as ${road.hero!.name}`, text: `Next: ${STORY[duel].title}` },
  ].filter((item) => item !== null && item !== undefined);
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

"use client";

import Link from "next/link";
import { useProgress } from "@/components/play/useProgress";

/** Entra na cidade, criando o personagem na primeira vez. */
export function StartRoad() {
  const hero = useProgress()?.road.hero;
  return (
    <Link
      href="/road-to-gm/town"
      className="mt-4 inline-flex min-h-14 items-center border-4 border-ink bg-sun px-6 font-display text-xl hover:bg-gold"
    >
      {hero ? `Continue as ${hero.name}` : "Start your journey"}
    </Link>
  );
}

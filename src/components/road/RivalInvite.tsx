"use client";

import type { Difficulty } from "@/core/road/road";
import Link from "next/link";
import { chapterInvite } from "@/core/coach/rival";
import { useRivalBook } from "@/components/road/RivalSync";
import { savedRival } from "@/components/coach/savedTraining";
import { NemesisIcon } from "./NemesisIcon";

export function RivalInvite({ chapter, mode }: { chapter: number; mode: Difficulty }) {
  const book = useRivalBook();
  const saved = savedRival.useSaved();
  if (!book || (!saved && !chapterInvite(chapter,book,mode))) return null;
  return <Link className="absolute right-3 bottom-3 flex max-w-[85%] items-center gap-2 border-2 border-ink bg-gold py-1 pr-3 pl-1 text-base leading-tight shadow-block hover:bg-paper"
    href="/road-to-gm/nemesis">
    <NemesisIcon className="size-12"/>
    <span><strong className="block">{saved ? "Resume duel" : book.rivalry.length ? "Victor is back!" : "A rival appears!"}</strong>
      {saved ? "Victor is waiting" : "Nemesis · Optional duel"}</span>
  </Link>;
}

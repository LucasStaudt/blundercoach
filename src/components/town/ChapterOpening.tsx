"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useModal } from "@/components/ui/useModal";
import type { Trip } from "@/core/road/journey";
import type { Card } from "@/core/road/story";
import { TripMap } from "@/components/road/TripMap";

interface ChapterOpeningProps {
  chapter: number;
  cards: readonly Card[];
  trip: Trip | null;
  start: string;
  onStart: () => void;
}

const scenes: Record<number,string[][]> = {
  2: [["master","vendor","kid"]],
  3: [["guild6","guild5","guild3"]],
  4: [["guild4","sylvie","fortuna"]],
  5: [["philidor","anderssen","morphy"]],
  6: [["scout","overlord","inspector"]],
  7: [["inspector","vendor"],["master","pete"],["mesa"]],
};

function ChapterArt({chapter,page}:{chapter:number;page:number}) {
  const cast = scenes[chapter]?.[page] ?? [];
  const daylight = chapter === 2 || chapter === 7;
  return <div aria-hidden="true" className="relative flex h-[clamp(6rem,20dvh,12rem)] items-end justify-center gap-3 overflow-hidden border-b border-[#b9884e]">
    <Image alt="" fill unoptimized src={daylight ? "/town/dream-dawn.webp" : "/town/dream-hall.webp"}
      className={chapter===3 ? "object-cover brightness-125 hue-rotate-30" : "object-cover"}/>
    <div className="absolute inset-0 bg-gradient-to-t from-[#221c19] via-transparent to-transparent"/>
    {cast.map((name,i)=><Image key={name} unoptimized alt="" width={160} height={240} src={"/town/vale/"+name+".webp"}
      className={`relative max-w-[30%] w-auto object-contain object-bottom drop-shadow-xl ${i===1 || cast.length===1 ? "h-[94%]" : "h-[80%]"}`}/>)}
  </div>;
}

export function ChapterOpening({chapter, cards, trip, start, onStart}: ChapterOpeningProps) {
  const [page, setPage] = useState(0);
  const modal = useModal(page,onStart);
  const {title, text, note} = cards[page];
  const last = page === cards.length - 1;
  const scroller = useRef<HTMLDivElement>(null);
  const ending = useRef<HTMLDivElement>(null);
  // No celular o texto pode não caber: o botão só vira a página depois que a pessoa viu o fim dela.
  const [more, setMore] = useState(false);
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setMore(!entry.isIntersecting), { root: scroller.current });
    watcher.observe(ending.current!);
    return () => watcher.disconnect();
  }, [page]);

  function goOn() {
    if (more) {
      const box = scroller.current!;
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      box.scrollBy({ top: box.clientHeight * 0.75, behavior: calm ? "auto" : "smooth" });
    } else if (last) onStart();
    else setPage(page + 1);
  }

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#120d09]/55 p-2">
      <section {...modal} aria-label={title}
        className="flex max-h-full w-full max-w-xl flex-col overflow-hidden rounded-md border-2 border-[#d7ac62] bg-[#221c19] text-[#fff1d4] shadow-xl outline-none!">
        <div key={page} ref={scroller} tabIndex={0} className="min-h-0 overflow-y-auto">
          {trip && page === 0 ? <TripMap trip={trip}/> : <ChapterArt chapter={chapter} page={page}/>}
          <div className="p-4 sm:p-5">
            <h2 className="font-display text-xl leading-tight text-[#ffdb8a] sm:text-2xl">{title}</h2>
            {text.split("\n\n").map(paragraph => (
              <p key={paragraph} className="mt-3 text-base leading-snug sm:text-lg">{paragraph}</p>
            ))}
            {note && <p className="mt-3 text-sm text-[#e7c99e]">{note}</p>}
          </div>
          <div ref={ending} className="h-px" />
        </div>
        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-[#9c7649] p-3">
          {!last && <button className="mr-auto min-h-11 text-sm underline" onClick={onStart}>Skip scene</button>}
          <button className="min-h-11 rounded-sm bg-[#ffda87] px-5 font-display text-ink hover:bg-gold" onClick={goOn}>
            {more ? "Read on ↓" : last ? start : "Go on"}
          </button>
        </div>
      </section>
    </div>
  );
}

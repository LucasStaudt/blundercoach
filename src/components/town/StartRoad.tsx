"use client";

import { DifficultyPicker, CampaignMedals } from "@/components/road/DifficultyPicker";
import Link from "next/link";
import { useState } from "react";
import { ChessAtlas, WinterTrip } from "@/components/road/ChessAtlas";
import { GrandmasterDream } from "./GrandmasterDream";
import { readDestination, saveDestination } from "./place";
import { useModal } from "@/components/ui/useModal";
import { destinations } from "@/core/road/journey";
import { chapterOf, difficultyOf, storyWins } from "@/core/road/road";
import { useProgress } from "@/components/play/useProgress";

/** Entra na cidade, criando o personagem na primeira vez. */
export function StartRoad() {
  const [panel, show] = useState<"atlas" | "dream" | "trip" | null>(null);
  const close = () => show(null);
  const road = useProgress()?.road;
  const hero = road?.hero;
  const mode = difficultyOf(road);
  const saved = road && readDestination(mode);
  const host = saved && destinations(hero?.country ?? "").includes(saved) ? saved : undefined;
  return (
    <>
    <DifficultyPicker />
    <Link
      href="/road-to-gm/town"
      className="mt-4 inline-flex min-h-14 items-center border-4 border-ink bg-sun px-6 font-display text-xl hover:bg-gold"
    >
      {hero ? (storyWins(road) ? `Continue as ${hero.name}` : `Start as ${hero.name}`) : "Start your journey"}
    </Link>
    <div className="mt-3 flex flex-wrap gap-x-4 text-base font-bold underline">
      <button className="min-h-11" onClick={()=>show("atlas")}>World chess atlas</button>
      {hero && <button className="min-h-11" onClick={()=>show("dream")}>Watch the opening</button>}
      {hero && chapterOf(road) < 3 && <button className="min-h-11" onClick={()=>show("trip")}>
        {host ? "Winter trip: " + new Intl.DisplayNames(["en"],{type:"region"}).of(host) : "Plan your winter trip"}
      </button>}
    </div>
    {panel && <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-3">
      {panel === "atlas" && <AtlasDialog home={hero?.country ?? ""} close={close}/>}
      {panel === "dream" && hero && <GrandmasterDream hero={hero} onClose={close}/>}
      {panel === "trip" && hero && <WinterTrip home={hero.country} initial={host} cancel={close}
        confirm={code=>{saveDestination(mode,code); close();}}/>}
    </div>}
    {road && <CampaignMedals road={road} />}
    </>
  );
}

function AtlasDialog({home,close}:{home:string; close:()=>void}) {
  const modal = useModal(undefined,close);
  return <section {...modal} aria-label="World chess atlas" className="flex max-h-[90dvh] w-full max-w-xl flex-col border-4 border-ink bg-paper">
    <ChessAtlas home={home}/>
    <button className="min-h-11 shrink-0 border-t-2 border-ink bg-gold font-bold" onClick={close}>Close</button>
  </section>;
}

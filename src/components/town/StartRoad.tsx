"use client";

import { DifficultyPicker, CampaignMedals } from "@/components/road/DifficultyPicker";
import { TrailIcon } from "@/components/ui/TrailIcon";
import Link from "next/link";
import { useState } from "react";
import { ChessAtlas } from "@/components/road/ChessAtlas";
import { GrandmasterDream } from "./GrandmasterDream";
import { TicketScene } from "./TicketScene";
import { hasTravelPass } from "@/core/road/tournament";
import { useModal } from "@/components/ui/useModal";
import { storyWins } from "@/core/road/road";
import { useProgress } from "@/components/play/useProgress";

/** Entra na cidade, criando o personagem na primeira vez. */
export function StartRoad() {
  const [panel, show] = useState<"atlas" | "dream" | "entry" | "ticket" | null>(null);
  const close = () => show(null);
  const road = useProgress()?.road;
  const hero = road?.hero;
  return (
    <>
    <DifficultyPicker />
    <Link
      href="/road-to-gm/town"
      className="action-main mt-3"
    >
      {hero ? (storyWins(road) ? `Continue as ${hero.name}` : `Start as ${hero.name}`) : "Start your journey"}
      <TrailIcon name="forward" />
    </Link>
    <div className="mt-1 flex flex-wrap gap-x-4 text-sm font-semibold text-ink-soft underline">
      <button className="min-h-11" onClick={()=>show("atlas")}>World chess atlas</button>
      {hero && <button className="min-h-11" onClick={()=>show("dream")}>Watch the opening</button>}
      {hero && road.won.includes("master") && <button className="min-h-11" onClick={()=>show("entry")}>Replay invitation</button>}
      {hero && hasTravelPass(road) && <button className="min-h-11" onClick={()=>show("ticket")}>Replay ticket ceremony</button>}
    </div>
    {panel && <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-3">
      {panel === "atlas" && <AtlasDialog home={hero?.country ?? ""} close={close}/>}
      {panel === "dream" && hero && <GrandmasterDream hero={hero} onClose={close}/>}
      {hero && (panel === "entry" || panel === "ticket") &&
        <TicketScene hero={hero} ticket={panel==="ticket"} replay onClose={close}/>}
    </div>}
    </>
  );
}

export function RoadAwards() {
  const road = useProgress()?.road;
  return road ? <CampaignMedals road={road} /> : null;
}

function AtlasDialog({home,close}:{home:string; close:()=>void}) {
  const modal = useModal(undefined,close);
  return <section {...modal} aria-label="World chess atlas" className="flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-xl bg-paper">
    <ChessAtlas home={home}/>
    <button className="action-main m-3 shrink-0" onClick={close}>Close</button>
  </section>;
}

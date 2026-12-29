import { useEffect, useRef } from "react";
import { useModal } from "@/components/ui/useModal";
import { ageIn } from "@/components/town/ages";
import { chapterOfDuel, type Hero } from "@/core/road/road";
import type { Tournament } from "@/core/road/tournament";
import { PieceIcon } from "./PieceIcon";
import styles from "./Ceremony.module.css";

export function Ceremony({hero,tournament,onClose}: {hero:Hero; tournament:Tournament; onClose:()=>void}) {
  const modal = useModal(undefined,onClose);
  const host = useRef<HTMLDivElement>(null);
  const chapter = chapterOfDuel(tournament.duels[0]);
  useEffect(()=>{
    let closed = false;
    let dispose: (()=>void) | undefined;
    void import("@/components/town/scene/heroStage").then(async ({createHeroStage})=>{
      if (closed || !host.current) return;
      const stage = createHeroStage(host.current);
      dispose = stage.dispose;
      await stage.show(hero.look,ageIn(chapter));
    }).catch(()=>dispose?.());
    return ()=>{ closed=true; dispose?.(); };
  },[hero.look,chapter]);
  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4">
    <section {...modal} aria-label={tournament.champion} className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-[#102d2a] text-center text-white shadow-2xl">
      <p className="pt-5 text-xs font-bold uppercase tracking-widest text-[#ffdf92]">{tournament.title} · 3 / 3</p>
      <h2 className="mb-4 font-display text-3xl">{tournament.champion}</h2>
      <div className={styles.stage}>
        <div ref={host} className="pointer-events-none absolute inset-0 grid place-items-center"><PieceIcon piece="k" className="size-24"/></div>
        <div aria-hidden className={styles.medal}>1</div>
        <div className={styles.podium}>{hero.name}</div>
      </div>
      <div className={styles.reward}>
        <strong className="text-xl text-[#ffdf92]">Gold medal · {["","","Regional trophy","National trophy","World trophy"][chapter]}</strong>
        <p className="mt-2 text-sm">{tournament.trophy}</p>
      </div>
      <button type="button" className="action-main mb-5" onClick={onClose}>See results</button>
    </section>
  </div>;
}

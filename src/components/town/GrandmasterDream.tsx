"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useModal } from "@/components/ui/useModal";
import type { Hero } from "@/core/road/road";
import styles from "./GrandmasterDream.module.css";

function Dreamer({look}: {look:Hero["look"]}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let active = true;
    void import("./scene/adventurer").then(({wardrobe}) => wardrobe(look,false)).then(frames => {
      const frame = frames[0].image as HTMLImageElement | HTMLCanvasElement;
      const canvas = ref.current;
      if (active && canvas) {
        canvas.width = frame.width;
        canvas.height = frame.height;
        canvas.getContext("2d")?.drawImage(frame,0,0);
      }
      frames.forEach(frame=>frame.dispose());
    }).catch(() => {});
    return () => { active = false; };
  },[look]);
  return <canvas ref={ref} className={styles.hero}/>;
}

export function GrandmasterDream({hero, onClose}: {hero:Hero; onClose:()=>void}) {
  const [shot, setShot] = useState(0);
  const [paused, pause] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const modal = useModal(shot,onClose);
  const awake = shot === 2;
  useEffect(() => {
    if (awake || paused) return;
    const timer = setTimeout(()=>setShot(shot+1), 4300);
    return () => clearTimeout(timer);
  },[shot,paused,awake]);
  return <section {...modal} aria-label="The empty chair" className={styles.frame} data-shot={shot} data-paused={paused}>
    <div className={styles.stage} aria-hidden="true">
      <div className={styles.light}/>

      <div className={styles.set}>
        <Dreamer look={hero.look}/>
        {awake && <Image unoptimized className={styles.kid} alt="" src="/town/vale/kid.webp" width={153} height={278}/>}
        <Image className={styles.table} src="/town/vale/mesa.webp" width={407} height={302} alt="" unoptimized/>
      </div>
      {!awake && <div className={styles.banner}>✦ &nbsp; GM {hero.name} &nbsp; ✦</div>}
    </div>
    <div className={styles.caption}>
      <div aria-live="polite" key={shot}>
        <p className="text-sm font-bold uppercase tracking-widest text-[#ebc682]">{["In a dream · The announcer",hero.name,"Back in the square · Kid Champion"][shot]}</p>
        <p className="font-display text-lg leading-tight sm:text-2xl">{[`“Please welcome our newest Grandmaster, ${hero.name}!”`, "“All those people clapping... Who saved me a seat?”", "“I did, Grandmaster. You fell asleep on my board. Three pawns each?”"][shot]}</p>
      </div>
      <div className="mt-2 flex items-center gap-4 text-base font-bold">
        {!awake && <><button onClick={onClose} className="min-h-11 underline">Skip</button>
          <button onClick={()=>pause(!paused)}>{paused ? "Play" : "Pause"}</button></>}
        <button className="ml-auto min-h-11 bg-[#f7cd7d] px-5 text-[#221816]" onClick={awake ? onClose : ()=>setShot(shot+1)}>{awake ? "Wake up" : "Next →"}</button>
      </div>
    </div>
  </section>;
}

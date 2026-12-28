"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { openClub } from "@/components/town/scene/club";

export default function ClubPreview() {
  const host = useRef<HTMLDivElement>(null);
  const preview = useRef<Awaited<ReturnType<typeof openClub>>>(null);
  const [status,setStatus] = useState("Loading the square…");
  const [walking,setWalking] = useState(false);
  const [wide,setWide] = useState(false);
  useEffect(()=>{
    let closed = false;
    import("@/components/town/scene/club").then(async ({openClub})=>{
      if (closed) return;
      const scene = await openClub(host.current!);
      if (closed) return scene.dispose();
      preview.current = scene;
      setStatus("");
    }).catch(()=>{if(!closed) setStatus("Could not load the preview. Please reload.")});
    return ()=>{closed=true;preview.current?.dispose();preview.current=null};
  },[]);
  return <section className="mx-auto max-w-5xl overflow-hidden rounded-xl bg-[#172b25] text-[#fff2cf]">
    <header className="flex items-center justify-between gap-3 p-4">
      <h1 className="font-display text-xl">The Local &amp; Victor</h1>
      <Link className="underline" href="/road-to-gm/town">Town</Link>
    </header>
    <div className="relative h-[60svh] min-h-80 touch-none cursor-grab active:cursor-grabbing">
      <div ref={host} className="absolute inset-0" />
      {status && <p role="status" className="absolute inset-0 grid place-items-center">{status}</p>}
    </div>
    <footer className="flex flex-wrap items-center justify-center gap-3 p-4">
      <button disabled={!!status} className="rounded bg-[#f2c069] px-4 py-2 font-bold text-[#172b25]" onClick={()=>{
        if(preview.current) preview.current.walking=!walking;
        setWalking(!walking);
      }}>{walking?"Stand still":"Walk"}</button>
      <button disabled={!!status} className="rounded border px-4 py-2" onClick={()=>{
        if(preview.current) preview.current.wide=!wide;
        setWide(!wide);
      }}>{wide?"Close up":"Town view"}</button>
      <span className="text-sm">Drag to turn the characters</span>
    </footer>
  </section>;
}

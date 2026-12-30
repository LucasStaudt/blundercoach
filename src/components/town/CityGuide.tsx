"use client";

import Link from "next/link";
import { useState } from "react";
import { useNotebook } from "../coach/notebookStore";
import { assignment } from "@/core/road/training";
import { useFide } from "@/components/road/useFide";
import { Federation } from "@/components/road/ChessAtlas";
import { CountryMap } from "@/components/road/CountryMap";
import { useModal } from "@/components/ui/useModal";
import { listCountries } from "@/core/road/countries";
import { district } from "@/core/road/district";
import { localClub, STOPS, stopKeys, visitChapter, type Stop } from "@/core/road/explore";
import { mapOf, type Cell } from "@/core/road/map";

const countries = listCountries();
const names = new Intl.DisplayNames(["en"],{type:"region"});
const button = "flex min-h-11 items-center justify-center rounded border border-[#967447] px-3 text-center font-bold hover:bg-[#ffe6a9]";
const primary = button + " bg-[#ffcf76]";
export type GuidePage = Stop | "city";

function StreetPlan({country,chapter,here}:{country:string;chapter:number;here:Cell}) {
  const map = district(mapOf("town",chapter),country);
  return <svg viewBox="0 0 400 310" className="mx-auto max-h-[30vh] w-full rounded bg-[#29483b]" aria-label="Street map. The white dot marks your position." role="img">
    {map.paths.map(([x,y,a,b],i)=><rect key={i} x={x*10} y={y*10} width={(a-x+1)*10} height={(b-y+1)*10} fill="#af9969"/>)}
    {map.buildings.map(([x,y,a,b],i)=><rect key={i} x={x*10} y={y*10} width={(a-x+1)*10} height={(b-y+1)*10} rx={4} fill="#935337" stroke="#d69962"/>)}
    {map.trees.map(([,x,y],i)=><circle key={i} cx={x*10+5} cy={y*10+5} r={7} fill="#53754c"/>)}
    {map.pond && <rect x={map.pond[0]*10} y={map.pond[1]*10} width={(map.pond[2]-map.pond[0]+1)*10} height={(map.pond[3]-map.pond[1]+1)*10} rx={9} fill="#4b9192"/>}
    {[[125,88,"Square"],[325,95,"Market"],[126,255,"Gardens"],[332,249,"Station"]].map(([x,y,title])=>
      <text key={title} x={x} y={y} textAnchor="middle" fontSize={17} fontWeight="bold" stroke="#1d241b" strokeWidth={5} paintOrder="stroke" fill="#ffe5a4">{title}</text>)}
    <circle cx={here[0]*10+5} cy={here[1]*10+5} r={7} stroke="#23180c" strokeWidth={3} fill="white"/>
  </svg>;
}

export function CityGuide({page,country,chapter,here,visit,inHall,unlocked,close,walk,change}:{
  page:GuidePage; unlocked:boolean; inHall:boolean; country:string; chapter:number; here:Cell; visit?:string; close:()=>void;
  walk:(stop:Stop|"square")=>void; change:(page:GuidePage)=>void;
}) {
  const { countries: players } = useFide();
  const book = useNotebook();
  const task = book && assignment(book,new Date());
  const modal = useModal(page,close);
  const [strongest,sort] = useState(false);
  const [code,choose] = useState(country === "NO" ? "JP" : "NO");
  const levels = localClub(code);
  return <section {...modal} aria-label="Explore" className="absolute inset-0 z-20 grid place-items-center bg-black/65 p-2">
    <div className="flex max-h-full min-h-0 w-full max-w-xl flex-col overflow-hidden rounded-lg border-2 border-[#c29b5e] bg-[#fff6df] text-base text-[#271f18] shadow-xl">
      <header className="flex shrink-0 items-center gap-2 bg-[#271f18] px-3 text-[#ffdc96]">
        {!inHall && <button className="min-h-12 font-bold aria-pressed:underline" aria-pressed={page==="city"} onClick={()=>change("city")}>City map</button>}
        <button className="min-h-12 px-2 font-bold aria-pressed:underline" aria-pressed={page==="station"} onClick={()=>change("station")}>Travel</button>
        <button className="ml-auto min-h-11 px-2" onClick={close}>Close</button>
      </header>
      <div tabIndex={0} className="min-h-0 space-y-3 overflow-y-auto p-3 sm:p-5">
        {page==="city" && <>
          <StreetPlan country={country} chapter={chapter} here={here}/>
          {task && <Link className={primary} href="/road-to-gm/training">Professor’s mission · {task.title}</Link>}
          <p>Pick a place to walk there. Tap the street to change course.</p>
          <div className="grid grid-cols-2 gap-2">
            <button className={button} onClick={()=>walk("square")}>Main square</button>
            {stopKeys.map(key=><button className={button+" flex-col py-2"} key={key} onClick={()=>walk(key)}>
              {STOPS[key].name}<span className="text-sm font-normal">{STOPS[key].action}</span>
            </button>)}
          </div>
        </>}
        {page==="station" && <>
          <h2 className="font-display text-xl">Where to next?</h2>
          {unlocked ? <p>Open ticket · Travel anytime. Your campaign stays where you left it.</p>
            : <div className="rounded border border-dashed border-[#85693c] bg-[#f3e4be] p-3">
              <strong>Win the regional tournament to travel</strong>
              <p>Finish first at the harbor club to earn an open ticket. You can scout destinations now.</p>
            </div>}
          <CountryMap country={code} onChoose={choose}/>
          <label className="flex min-h-10 items-center gap-2 text-sm font-bold">
            <input type="checkbox" checked={strongest} onChange={e=>sort(e.target.checked)} className="size-4"/> Highest classical rating first
          </label>
          <select tabIndex={0} aria-label="Destination" className="min-h-11 w-full rounded border border-[#967447] bg-white px-2 font-bold" value={code} onChange={e=>choose(e.target.value)}>
            {(strongest ? [...countries].sort((a,b)=>(players[b.code]?.[0]?.rating ?? 0)-(players[a.code]?.[0]?.rating ?? 0)) : countries).map(c=><option key={c.code} value={c.code}>{c.name} · {players[c.code]?.[0]?.rating ?? "Unlisted"}</option>)}
          </select>
          <p className="text-sm">Country list shows the highest listed classical rating.</p>
          <p><b>Local bots</b> · {levels.map(l=>l.rating).join(" / ")} (estimated)</p>
          {unlocked && <Link className={primary} href={"/road-to-gm/town?visit="+code}>Visit {names.of(code)} · {["","Old town","Coast","Winter"][visitChapter(code)]}</Link>}
          <Federation country={code}/>
        </>}
        {page==="school" && <>
          <h2 className="font-display text-xl">Chess gardens{country && " · "+names.of(country)}</h2>
          <Link className={primary} href="/road-to-gm/training">{task ? "Mission · "+task.title+" ("+task.slips.length+")" : "The Professor’s workshop"}</Link>
          <p>Choose a local bot for a regular Play game. These estimated ratings are separate from your story rating.</p>
          {localClub(country).map(level=><Link key={level.id} href={"/play?level="+level.id} className={button}>{level.name} · {level.rating}</Link>)}
        </>}
        {page==="market" && <>
          <h2 className="font-display text-xl">Puzzle market</h2>
          <p>“My price? Find the move I missed.”</p>
          <Link className={primary} href="/road-to-gm/training">Play today’s market challenge</Link>
          <Link href="/tactics" className={primary}>Solve tactics</Link>
          <Link href="/coach" className={button}>Review your own mistakes</Link>
        </>}
      </div>
      {visit && <Link href="/road-to-gm/town" className={primary+" shrink-0"}>Return to campaign</Link>}
    </div>
  </section>;
}

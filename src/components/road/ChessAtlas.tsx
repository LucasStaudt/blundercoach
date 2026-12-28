"use client";

import Image from "next/image";
import { useState } from "react";
import { listCountries } from "@/core/road/countries";
import { destinations, hostOf, tripTo } from "@/core/road/journey";
import { useFide } from "./useFide";
import { useModal } from "@/components/ui/useModal";
import { CountryMap } from "./CountryMap";
import { TripMap } from "./TripMap";

const countries = listCountries();
const names = new Intl.DisplayNames(["en"], {type:"region"});

export function Federation({country}: {country:string}) {
  const { countries: players, edition, local } = useFide();
  const rows = players[country];
  if (!country) return null;
  return <section className="mt-3 overflow-hidden rounded-lg border border-ink/15 text-base leading-tight">
    <h3 className="flex items-center gap-2 bg-harbor p-2 font-bold text-paper">
      <Image src={"/flags/"+country.toLowerCase()+".svg"} width={32} height={24} alt="" unoptimized/>
      {names.of(country)} · Classical
    </h3>
    {!rows ? <p className="p-2">No verified entry in this edition.</p> :
      rows.map(({name, rating, id}) => <div key={name} className="flex items-center justify-between gap-2 p-2 odd:bg-board-light">
        {id ? <a className="underline" href={"https://ratings.fide.com/profile/"+id} target="_blank" rel="noreferrer">{name}</a> : <span>{name}</span>}
        <strong className="tabular-nums">{rating}</strong>
      </div>)}
    <p className="border-t border-ink/30 p-2 text-sm">{edition} · <a className="underline" href="https://ratings.fide.com/download_lists.phtml" target="_blank" rel="noreferrer">FIDE</a>{local && <> via <a href="https://openpawn.org/ratings/countries" target="_blank" rel="noreferrer" className="underline">OpenPawn</a> and <a href="https://georgelichess.com/fide-chess-rankings" target="_blank" rel="noreferrer" className="underline">GeorgeLiChess</a></>}</p>
  </section>;
}

export function ChessAtlas({home}: {home:string}) {
  const [country, choose] = useState(home || "BR");
  return <div className="min-h-0 overflow-y-auto p-4">
    <h2 className="font-display text-2xl">World chess atlas</h2>
    <p className="mb-3 text-base">Explore real federation leaders, separate from the story standings. Pick a country on the map or in the list.</p>
    <CountryMap country={country} onChoose={choose}/>
    <select aria-label="Explore country" className="mt-3 min-h-11 w-full rounded-lg border border-ink/20 bg-paper px-2 font-bold" value={country} onChange={e=>choose(e.target.value)}>
      {countries.map(({code,name})=><option key={code} value={code}>{name}</option>)}
    </select>
    <Federation country={country}/>
  </div>;
}

export function WinterTrip({home, initial, cancel, confirm, booking = false}: {booking?:boolean; home:string; initial?:string; cancel?:()=>void; confirm:(code:string)=>void}) {
  const { countries: players } = useFide();
  const modal = useModal(undefined,cancel);
  const [code, choose] = useState(() => hostOf(3, home, initial));
  const trip = tripTo(3, home, code);
  return <section {...modal} aria-label="Choose your destination" className="absolute inset-0 z-10 grid place-items-center bg-black/60 p-2">
    <div className="flex max-h-full min-h-0 w-full max-w-xl flex-col overflow-hidden rounded-xl bg-paper">
      <div tabIndex={0} className="min-h-0 overflow-auto p-4">
        {cancel && <button className="float-right px-2 font-bold underline" onClick={cancel}>Cancel</button>}
        <p className="text-sm font-bold uppercase tracking-widest">Chapter 3 · Winter invitation</p>
        <h2 className="font-display text-2xl">Where should we play?</h2>
        <p className="mb-3 text-base">{!booking ? "Choose where to play when you reach chapter 3. You can change your choice until then." : "Five clubs offered to host the championship this winter. Select a country to preview the route and confirm your flight."}</p>
        <p className="mb-1 text-sm font-bold">Highest listed classical rating</p>
          <div className="mb-3 flex flex-wrap gap-1">
          {destinations(home).map(c=><button key={c} aria-pressed={code===c} onClick={()=>choose(c)}
            className="flex min-h-11 grow items-center justify-center gap-2 rounded-lg border border-ink/20 px-2 text-base font-bold aria-pressed:bg-lagoon aria-pressed:text-white"><Image src={"/flags/"+c.toLowerCase()+".svg"} width={22} height={16} alt="" unoptimized/>{names.of(c)} · {players[c]?.[0]?.rating ?? "—"}</button>)}
        </div>
        {trip ? <TripMap key={code} trip={trip}/> : <CountryMap country={code} options={destinations(home)} onChoose={choose}/>}
        <Federation country={code}/>
      </div>
      <button className="min-h-12 shrink-0 action-main rounded-t-none" onClick={()=>confirm(code)}>{booking ? "Travel to" : "Plan trip to"} {names.of(code)}</button>
    </div>
  </section>;
}

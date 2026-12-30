"use client";

import Link from "next/link";
import { Chess } from "chess.js";
import { useMemo, useState } from "react";
import { SkinIcon } from "@/components/skins/SkinShape";
import { useProgress } from "@/components/play/useProgress";
import { readChapter } from "@/components/town/place";
import { updateRoad } from "@/components/town/updateRoad";
import { GameBoard } from "@/components/board/GameBoard";
import { ActionButton, MatchPanel, MatchStrip, TurnStatus } from "@/components/board/MatchPanel";
import { useMatch } from "@/components/board/useMatch";
import { GameShell } from "@/components/layout/GameShell";
import { outcomeOf, type Outcome } from "@/core/chess/game";
import { nearestLevel } from "@/core/engine/levels";
import { events, field, invited, eligible, sides, shop, items, names, table, type Entry, type Side, type Highlight } from "@/core/road/circuit";
import { changeItem, chapterOf, difficultyOf, finishSide, goldOf, peakOf, ratingOf, registerSide, seasonOf, type Road } from "@/core/road/road";
import { TOURNAMENTS, writePoints } from "@/core/road/tournament";
import { TITLES } from "@/core/road/titles";
import { POSITIONS } from "@/core/road/positions";
import { TournamentPanel } from "@/components/town/TournamentPanel";

const tabs = ["Calendar","Gazette","Trophy room","Shop"] as const;
const panel="rounded-2xl bg-paper p-4 text-ink sm:p-5";
const back=<Link className="inline-block py-2 font-bold underline" href="/road-to-gm/town">Back to town</Link>;

export default function Circuit() {
  const road=useProgress()?.road;
  if (!road) return null;
  if (!road.hero) return <Link className="action-main" href="/road-to-gm">Create your character</Link>;
  return <SeasonHome key={difficultyOf(road)} road={road}/>;
}

function SeasonHome({road}:{road:Road}) {
  const s=seasonOf(road), rating=ratingOf(road), gold=goldOf(road);
  const [tab,setTab]=useState<typeof tabs[number]>("Calendar");
  const [major,setMajor]=useState(false);
  const [game,setGame]=useState(false);
  const [notice,setNotice]=useState("");
  const event=readChapter(difficultyOf(road))>=chapterOf(road)?TOURNAMENTS[chapterOf(road)]:undefined;
  const hero=road.hero!;
  const active=s.active;
  const latest=s.history[0];
  const invite=invited(s,rating);
  function enter(id:Side) {
    setNotice("");
    updateRoad((r,t)=>registerSide(r,id,t));
  }
  if (active && game) return <Board key={active.seed+"-"+active.scores.length} entry={active} road={road}
    leave={()=>setGame(false)} finish={(outcome,moves)=>{
      const after=updateRoad((r,t)=>finishSide(r,active,outcome,t,moves));
      setNotice("Round "+(active.scores.length+1)+" · "+({win:"Victory",draw:"Draw",loss:"Defeat"})[outcome]+
        (active.scores.length===2?" · Finished #"+seasonOf(after).history[0]?.place+" · +"+(goldOf(after)-gold)+" gold":""));
      setGame(false);
    }}/>;
  return <main className="mx-auto max-w-5xl space-y-4 pb-6">
    <header className="rounded-2xl bg-[#162d35] px-5 pb-5 pt-2 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#ffe0a5]">{back}<strong>{hero.name} · {rating} rating · {gold} gold</strong></div>
      <h1 className="font-display text-3xl">Chess circuit</h1>
      <p className="mt-1 text-sm text-[#c1e5dc]">Week {s.week} · Finish an event to advance. Your campaign rating is safe in side events.</p>
      <nav className="mt-4 flex flex-wrap gap-2" aria-label="Circuit">
        {tabs.map(t=><button key={t} aria-pressed={tab===t} className="min-h-11 rounded-lg bg-white/10 px-3 text-sm font-bold hover:bg-white/20 aria-pressed:bg-[#ffe0a5] aria-pressed:text-[#162d35]" onClick={()=>{setTab(t);setNotice("");}}>{t}</button>)}
      </nav>
    </header>
    {notice && <p role="status" className="rounded-xl bg-[#fff0c3] p-3 font-bold text-ink">{notice}</p>}
    {tab==="Calendar" && <>
      {event && <section className={panel+" flex flex-wrap items-center justify-between gap-3"}>
        <div><p className="text-sm font-bold text-lagoon">Campaign · Rated</p><h2 className="font-display text-xl">{event.title}</h2></div>
        <button className="action-main" onClick={()=>setMajor(true)}>View field &amp; standings</button>
      </section>}
      {active ? <section className={panel}>
        <p className="text-sm font-bold text-lagoon">Registered in week {active.week} · Round {active.scores.length+1} of 3</p>
        <h2 className="font-display text-2xl">{events[active.id].title}</h2>
        <p className="my-2 text-sm">{events[active.id].rule}. Completed rounds are saved. Leaving during a game restarts that round.</p>
        <ol>{table(active,active.week).map(({index,score})=>{
          const bot=field(active.id,active.week)[index];
          return <li key={index} className="flex justify-between border-t border-ink/10 py-2"><span>{bot?bot.name+" · "+bot.rating:hero.name+" (you)"}</span><strong>{writePoints(score)}</strong></li>;
        })}</ol>
        <button className="action-main mt-4" onClick={()=>setGame(true)}>Play {field(active.id,active.week)[active.scores.length].name}</button>
      </section> : <>
        {invite && <aside className="rounded-xl bg-[#ffedbd] p-4 text-[#503018]"><strong>Invitation for {hero.name}</strong><p>Your podium finish earned you a seat at the Masters Invitational. The club has reserved board one.</p></aside>}
        <div className="grid gap-3 md:grid-cols-3">{sides.map(id=>{
          const e=events[id],bots=field(id,s.week), unlocked=eligible(id,s,rating);
          const average=Math.round((bots.reduce((a,b)=>a+b.rating,0)+rating)/4);
          return <section className={panel+" flex flex-col gap-2"} key={id}>
            <p className="text-sm font-bold text-lagoon">{id==="masters"?"By invitation":e.rating?e.rating+"+ rating":"Open to all"}</p>
            <h2 className="font-display text-xl">{e.title}</h2>
            <p className="text-sm">{e.rule}</p>
            <p className="rounded-lg bg-mist p-2 text-sm font-semibold">Average {average} · {e.prize} / {e.prize/2} / {e.prize/4} gold</p>
            <ul className="mb-2 text-sm">{[...bots,{name:hero.name+" (you)",rating}].map((b,i)=><li key={i} className="flex justify-between gap-2 border-b border-ink/10 py-2"><span className="break-all">{b.name}</span><b>{b.rating}</b></li>)}</ul>
            {unlocked?<button className="action-main mt-auto" onClick={()=>enter(id)}>Enter tournament</button>:<p className="mt-auto text-sm font-semibold">Requires {e.rating} rating{id==="masters"?" and a podium finish":""}.</p>}
          </section>;
        })}</div>
      </>}
      {s.last && <details className={panel}>
        <summary className="cursor-pointer font-bold">Last result · {events[s.last.id].title}</summary>
        <ol>{table(s.last,s.last.week).map(({index,score},i)=><li key={index} className="flex justify-between border-b border-ink/10 py-2">
          <span>#{i+1} {field(s.last!.id,s.last!.week)[index]?.name ?? hero.name}</span><strong>{writePoints(score)}</strong>
        </li>)}</ol>
      </details>}
      <p className="text-sm text-white">Each side event is a four-player round robin. Win 1, draw ½, loss 0. Ties follow entry order. Other boards are simulated. Finish all three rounds before entering another side event.</p>
    </>}
    {tab==="Gazette" && <section className={panel}>
      <h2 className="font-display text-2xl">The Board One Gazette</h2>
      <p className="my-3 rounded-lg bg-mist p-3">Victor Knell · {s.victorCups} trophies · Recent form {s.form>0?"+":""}{s.form}</p>
      {!latest && <p>First edition due after your first tournament. Victor has entered the circuit.</p>}
      {s.history.map(r=><article key={r.week} className="border-t border-ink/15 py-4">
        <p className="text-sm font-bold text-lagoon">Week {r.week} · {names[r.id]}</p>
        <h3 className="font-display text-xl">{r.place===1?hero.name+" takes the trophy":hero.name+" finishes #"+r.place+" with "+writePoints(r.points)+"/3"}</h3>
        {r.upset>0 && <p>Upset of the week! {hero.name} defeated a {r.upset}-rated opponent.</p>}
        <p>Victor {r.rank===1?"wins":"finishes #"+r.rank+" at"} the {names[r.rival]}. {r.rank===1?"“I’m running out of shelf space.”":r.rank>2?"“Back to the practice board.”":"“Next time, that cup is mine.”"}</p>
      </article>)}
    </section>}
    {tab==="Trophy room" && <section className={panel}>
      <h2 className="font-display text-2xl">Trophy room</h2>
      <p className="my-2">{s.cups} victories · {s.podiums} podiums</p>
      <div className="mb-4 flex flex-wrap gap-2">{TITLES.filter(t=>t.from<=peakOf(road)).map(t=><span className="rounded-lg bg-[#ffeac1] px-3 py-2 font-bold" key={t.name}>{t.name}</span>)}</div>
      {Object.values(TOURNAMENTS).map(e=>e?.duels.every(id=>road.won.includes(id)) && <p className="mb-2 font-bold text-lagoon" key={e.title}>{e.champion}</p>)}
      {s.highlight && <Replay clip={s.highlight}/>}
      <h3 className="font-bold">Recent medals &amp; upsets</h3>
      {!s.podiums && <p>Place in the top three to earn your first medal.</p>}
      {s.history.filter(r=>r.place<=3 || r.upset).map(r=><p className="border-b border-ink/10 py-3" key={r.week}>Week {r.week} · {names[r.id]} · {["","Gold","Silver","Bronze"][r.place] || "#"+r.place} · +{r.prize} gold {r.upset>0 && "· Beat "+r.upset}</p>)}
    </section>}
    {tab==="Shop" && <div className="grid gap-3 sm:grid-cols-2">{items.map(id=>{
      const item=shop[id],owned=s.owned.includes(id), worn=s.equipped.includes(id);
      return <section key={id} className={panel+" flex flex-col gap-2"}>
        <div className="flex items-center gap-3">
            <div aria-hidden="true" className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#203042]">
              {id==="pieces" ? <SkinIcon set="ink" piece="n" color="white" className="size-12"/> :
               id==="board" ? <div className="size-full" style={{background:"repeating-conic-gradient(#ae734e 0 25%,#f8e1b5 0 50%) 0 0 / 28px 28px"}}/> :
               id==="effect" ? <span className="text-4xl text-[#ffd579] motion-safe:animate-pulse">☀</span> :
               <span className="size-9 rounded-full border-2 border-white/30" style={{backgroundColor:id==="coat"?"#ecac3a":"#8951ba"}}/>}
            </div>
            <h2 className="font-display text-xl">{item.name}</h2>
          </div><p className="mb-2 text-sm">{item.note}</p>
        <button className="action-quiet mt-auto disabled:opacity-60" disabled={!owned && gold<item.price} onClick={()=>{
          const after=updateRoad((r,t)=>changeItem(r,id,t));
          setNotice(item.name+(seasonOf(after).equipped.includes(id)?" equipped":" removed"));
        }}>{owned?(worn?"Unequip":"Equip"):gold<item.price?"Need "+(item.price-gold)+" more gold":"Buy & equip · "+item.price+" gold"}</button>
      </section>;
    })}</div>}
    {major && event && <div className="fixed inset-0 z-50"><TournamentPanel tournament={event} road={road} hero={hero} onClose={()=>setMajor(false)}/></div>}
  </main>;
}

const middlegames=[POSITIONS.champion,POSITIONS.presto,POSITIONS.vance];
function Replay({clip}:{clip:Highlight}) {
  const [step,setStep]=useState(0);
  const frames=useMemo(()=>{
    const chess=new Chess(clip.id==="port"?middlegames[clip.round]?.fen:undefined);
    const frames=[{fen:chess.fen(),san:"Start"}];
    try {
      for(const move of clip.moves) {
        const played=chess.move({from:move.slice(0,2),to:move.slice(2,4),promotion:move[4]});
        frames.push({fen:chess.fen(),san:played.san});
      }
    } catch {return [];}
    return frames;
  },[clip]);
  if(!frames[step]) return null;
  const rival=field(clip.id,clip.week)[clip.round];
  return <details className="mb-4 rounded-xl bg-mist p-3">
    <summary className="cursor-pointer font-bold">Best circuit win · {rival.name} ({rival.rating})</summary>
    <div className="mx-auto mt-3 max-w-sm">
      <GameBoard campaign fen={frames[step].fen} orientation={clip.id!=="port" && clip.round===1?"black":"white"} moves={[]} onMove={()=>{}}/>
      <div className="mt-2 flex items-center justify-between gap-2">
        <button className="min-h-11 font-bold disabled:opacity-40" disabled={!step} onClick={()=>setStep(step-1)}>Previous</button>
        <strong>{frames[step].san}</strong>
        <button className="min-h-11 font-bold disabled:opacity-40" disabled={step===frames.length-1} onClick={()=>setStep(step+1)}>Next</button>
      </div>
      <input className="w-full" type="range" aria-label="Move" value={step} min={0} max={frames.length-1} onChange={e=>setStep(Number(e.target.value))}/>
    </div>
  </details>;
}

function Board({entry,road,finish,leave}:{entry:Entry;road:Road;finish:(o:Outcome,moves:string[])=>void;leave:()=>void}) {
  const index=entry.scores.length, bot=field(entry.id,entry.week)[index];
  const position=entry.id==="port"?middlegames[index]:undefined;
  const side=!position && index===1?"black":"white";
  const level=nearestLevel(bot.rating+({easy:-200,medium:0,hard:200})[difficultyOf(road)]);
  const match=useMatch({opponent:level.sight,start:position?.fen,judge:outcomeOf,onEnd:(g,_p,o)=>finish(o,g.moves.map(m=>m.from+m.to+(m.promotion??"")))});
  const title=bot.name+" · "+bot.rating;
  const subtitle=events[entry.id].title+" · Round "+(index+1)+"/3";
  return <GameShell board={<GameBoard campaign {...match.board} orientation={side}/>}
    strip={match.playing && <MatchStrip match={match} name={title} result=""/>}
    panel={<MatchPanel scan={false} match={match} title={title} subtitle={subtitle} status={match.playing?<TurnStatus myTurn={match.myTurn}/>:<><p className="font-bold md:hidden">{title} · {subtitle}</p><strong>You play {side}</strong></>}>
      {position && <p>{position.name}</p>}
      {match.playing?<ActionButton onClick={match.resign}>Resign round</ActionButton>:<>
        <ActionButton main onClick={()=>match.begin(side)}>Start round</ActionButton>
        <ActionButton onClick={leave}>Back to standings</ActionButton>
      </>}
    </MatchPanel>}/>;
}

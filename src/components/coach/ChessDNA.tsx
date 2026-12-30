"use client";

import Link from "next/link";
import { useState } from "react";
import { chessDNA, traits } from "@/core/coach/dna";
import { useProgress } from "@/components/play/useProgress";
import { useOwnGames } from "./ownGames";
import styles from "./ChessDNA.module.css";

const demo = [70,90,60,80,30,50];
const axes = [[0,-1],[.866,-.5],[.866,.5],[0,1],[-.866,.5],[-.866,-.5]];
function points(values:number[]) {
  return axes.map(([x,y],i)=>[210+x*values[i],151+y*values[i]].join(",")).join(" ");
}

function Radar({values,previous}:{values:number[];previous?:number[]}) {
  return <svg viewBox="0 0 420 302" className={styles.chart} role="img"
    aria-label={traits.map(([key],i)=>key+" "+values[i]+"%").join(", ")}>
    {[25,50,75,100].map(r=><polygon key={r} points={points(axes.map(()=>r))}
      fill="#aba3ff" fillOpacity=".035" stroke="#c9c2ff" strokeOpacity=".24"/>)}
    {axes.map(([x,y],i)=><path key={i} d={`M210 151l${x*100} ${y*100}`} stroke="#c9c2ff" strokeOpacity=".2"/>)}
    {previous && <polygon points={points(previous)} stroke="#ffc18d" strokeWidth="2" strokeDasharray="5 4" fill="none"/>}
    <polygon points={points(values)} fill="#9184ff" fillOpacity=".38" stroke="#bcb1ff" strokeWidth="2.5" strokeLinejoin="round"/>
    {axes.map(([x,y],i)=>{
      const tx=210+x*119, ty=151+y*124;
      return <g key={i}>
        <circle cx={210+x*values[i]} cy={151+y*values[i]} r="4" fill="#fff" stroke="#8871ed" strokeWidth="2"/>
        <text x={tx} y={ty-3} textAnchor={x>0?"start":x<0?"end":"middle"} fill="#e7e5ff" fontSize="14" fontWeight="550">
          {traits[i][0]}<tspan x={tx} dy="18" fill="#fff" fontWeight="750">{values[i]}%</tspan>
        </text>
      </g>;
    })}
  </svg>;
}

export function ChessDNA({full=false}:{full?:boolean}) {
  const games=useOwnGames();
  const progress=useProgress();
  const [side,setSide]=useState<"all"|"white"|"black">("all");
  const {latest,earlier,total}=chessDNA(games,progress?.form ?? [],side);
  const example=!latest && side==="all";
  const loss=latest?.loss;
  const prior=earlier?.loss;
  return <section id="chess-dna" className={full ? styles.card : `${styles.card} ${styles.preview}`} aria-label="Chess DNA">
    <div className={styles.hero}>
      <div className={styles.copy}>
        <div className={styles.kicker}><span aria-hidden>✦</span> Chess DNA</div>
        <h2 className={styles.title}>{!latest ? example ? "What kind of player are you?" : "No games on this side yet" :
          total<3 ? "Your first moves" : latest.style}</h2>
        {latest ? <>
          <p>Your first eight moves in {latest.count === 1 ? "one game" : "your latest "+latest.count+" games"}.{full && " Each axis shows how often you played that way."}</p>
          <div className={styles.record}>{latest.wins}W · {latest.draws}D · {latest.count-latest.wins-latest.draws}L
            <span>{total<6 ? (6-total)+" more to compare" : "vs. previous "+earlier?.count}</span></div>
        </> : <p>Play eight moves on your side and finish the game without hints or takebacks. Or bring a completed game to your coach.</p>}
        {full ? <div className={styles.filters} role="group" aria-label="Filter games by side">
          {(["all","white","black"] as const).map(s=><button key={s} aria-pressed={side===s} onClick={()=>setSide(s)}>{s==="all"?"Both sides":s}</button>)}
        </div> : null}
        <div className={styles.actions}>
          {latest && !full ? <Link href="/profile#chess-dna">Explore my progress →</Link> : <Link href="/play">Play a game →</Link>}
          <Link href="/coach#review">Review a game</Link>
        </div>
      </div>
      <div className={styles.visual}>
        {example && <span className={styles.sample}>Example · sample data</span>}
        {latest || example ? <Radar values={latest?.values ?? demo} previous={earlier?.values}/> : <p>Select both sides or play as {side}.</p>}
        {earlier && <div className={styles.legend}>━━ Latest {earlier.count} <span>┄┄ Previous {earlier.count}</span></div>}
      </div>
    </div>
    {full && latest && <div className={styles.detail}>
      <h3 className="font-display text-xl">Opening habits</h3>
      <p className="text-sm text-ink-soft">These frequencies describe your style. Higher isn’t always better. Changes are in percentage points.</p>
      <div className={styles.stats}>{traits.map(([label,description],i)=>{
        const value=latest.values[i], delta=earlier ? value-earlier.values[i] : null;
        return <div key={label}>
          <div className="flex items-baseline gap-2"><strong>{label}</strong>
            <b className="ml-auto">{value}%</b>{delta!==null && <span className="text-sm text-ink-soft">{delta>0?"+":""}{delta} pp</span>}</div>
          <div className={styles.track}><div style={{width:value+"%"}}/></div>
          <p className="text-sm text-ink-soft">{description}</p>
        </div>;
      })}</div>
      <div className={styles.quality}>
        <strong>Full-game performance</strong>
        {loss!=null ? <p>Average win chance lost per move
          {prior!=null && <> · previously <b>{prior.toFixed(1)}%</b> over {earlier?.reviewed} reviewed</>} · now <b>{loss.toFixed(1)}%</b> over {latest.reviewed} reviewed. Lower is better.</p>
          : <p>Complete a Stockfish review with at least ten moves on your side to measure how much winning chance you give up per move.</p>}
      </div>
      <p className="mt-4 text-sm text-ink-soft">{total} eligible {total===1?"game":"games"} on this device · Play and Coach. {total<6?"Comparisons start at six games.":"Comparing equal groups of up to ten by game date."}</p>
    </div>}
  </section>;
}

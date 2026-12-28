"use client";

import Link from "next/link";
import { useState } from "react";
import { BoardPreview } from "@/components/board/BoardPreview";
import { ActionButton } from "@/components/board/MatchPanel";
import { Panel } from "@/components/ui/Panel";
import { TWINS } from "@/core/tactics/twins";

export default function Twins() {
  const [index,setIndex] = useState(0);
  const [answers,setAnswers] = useState<number[]>([]);
  const pair = TWINS[index];
  const done = answers.length>index;
  const score = answers.filter((a,i)=>TWINS[i].answer===a).length;
  return <Panel className="mx-auto max-w-4xl p-4 sm:p-6">
    <h1 className="font-display text-2xl">Spot the difference · {index+1}/{TWINS.length}</h1>
    <p className="mt-2 font-bold">{pair.question}</p>
    <p className="text-base">One piece moved. Choose A or B. White is at the bottom.</p>
    <div className="mt-3 grid grid-cols-2 gap-2 sm:gap-5">
      {pair.boards.map((fen,i)=><button key={fen} disabled={done} onClick={()=>setAnswers([...answers,i])}
        className="group text-left" aria-label={"Choose position "+(i?"B":"A")}>
        <BoardPreview position={fen.split(" ")[0]} label={i?"B":"A"} arrows={[{...pair.arrow,color:"var(--color-sun)"}]} marks={done?[pair.defender]:[]}/>
        <span className={"mt-2 block border-2 border-ink p-2 text-center font-display group-enabled:group-hover:bg-gold "+(done && pair.answer===i?"bg-gold":"")}>{i?"B":"A"}{done && pair.answer===i && " ✓"}</span>
      </button>)}
    </div>
    {done && <div role="status" className="mt-4 bg-board-light p-3"><strong>{answers[index]===pair.answer?"Exactly!":"Look again."} {score}/{answers.length} correct.</strong> {pair.why}</div>}
    {done && (index<TWINS.length-1?<ActionButton main onClick={()=>setIndex(index+1)}>Next pair</ActionButton> :
      <Link className="mt-4 block font-bold underline" href="/tactics/daily">Play the Daily Five</Link>)}
    <Link className="mt-4 block underline" href="/tactics">Back to tactics</Link>
  </Panel>;
}

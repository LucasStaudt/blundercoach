"use client";

import Link from "next/link";
import { useState } from "react";
import { updateProgress, useProgress } from "@/components/play/useProgress";
import { BoardPreview } from "@/components/board/BoardPreview";
import { Panel } from "@/components/ui/Panel";
import { DIFFICULTIES, cleared, LABEL } from "@/core/road/road";
import { BOARDS, DEFAULT_BOARD, equippedBoard, type BoardId } from "@/core/skins/boards";
import { MoveEffect } from "./MoveEffect";
import { useChosenSet } from "./useSkins";

export function BoardCollection() {
  const progress = useProgress();
  const set = useChosenSet();
  const [preview,setPreview] = useState<BoardId | null>(null);
  const [tick,repeat] = useState(0);
  const current = progress ? equippedBoard(progress.road,progress.board) : DEFAULT_BOARD;
  const id = preview ?? current.id;
  const owned = id==="classic" || (progress && cleared(progress.road,id));
  const equip = (effects:boolean) => updateProgress(p=>({...p,board:{id,effects,at:Date.now()}}));
  const choices:BoardId[] = ["classic",...DIFFICULTIES];
  return <Panel id="boards" className="mt-6 grid items-center gap-5 p-4 sm:grid-cols-[13rem_1fr]">
    <div className="relative mx-auto w-full max-w-52">
      <BoardPreview position="r1bq1rk1/ppp2ppp/2np1n2/4p3/4P3/2NP1N2/PPP2PPP/R1BQ1RK1" set={set} label={BOARDS[id].name+" preview"} board={id}/>
      {id!=="classic" && tick>0 && <MoveEffect key={tick} id={id} side="white" to="f3"/>}
    </div>
    <div>
      <h2 className="font-display text-xl">Campaign boards</h2>
      <p className="text-base">Each crown unlocks a board and a move effect. In use · {BOARDS[current.id].name}</p>
      <div className="my-3 flex flex-wrap gap-2">
        {choices.map(key=><button key={key} aria-pressed={key===id}
          onClick={()=>{setPreview(key);repeat(n=>n+1);}}
          className="flex min-h-11 items-center gap-2 border-2 border-ink px-2 font-bold aria-pressed:bg-gold">
          <span className="size-5 border border-ink" style={{background:BOARDS[key].dark}}/>{BOARDS[key].name}
        </button>)}
      </div>
      {id!=="classic" && <button onClick={()=>repeat(n=>n+1)} className="mb-2 block min-h-10 font-bold underline">Preview {BOARDS[id].effect} on f3</button>}
      {!owned ? <Link href="/road-to-gm" className="font-bold underline">Finish {LABEL[id]} to unlock {BOARDS[id].name}</Link> :
        id!==current.id ? <button className="min-h-11 border-2 border-ink bg-sun px-3 font-bold" onClick={()=>equip(id!=="classic")}>Use this board</button> :
        id!=="classic" && <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={current.effects} onChange={e=>equip(e.target.checked)}/>Show effects during play</label>}
    </div>
  </Panel>;
}

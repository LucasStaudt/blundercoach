"use client";

import Link from "next/link";
import { useState } from "react";
import { useCoach } from "@/components/coach/useCoach";
import { Lesson } from "@/components/coach/Lesson";
import { useNotebook, updateNotebook } from "@/components/coach/notebookStore";
import { answerSlip } from "@/core/coach/notebook";
import { useProgress } from "@/components/play/useProgress";
import { PracticeMatch } from "@/components/coach/PracticeMatch";
import { FINALS } from "@/core/road/titleMatches";
import { POSITIONS } from "@/core/road/positions";
import { replayOf } from "@/core/road/road";
import { dayOf } from "@/core/coach/notebook";
import { assignment } from "@/core/road/training";

export default function Training() {
  const road = useProgress()?.road;
  const veteran = road && replayOf(road)?.active;
  const [practice,choose] = useState<number | null>(null);
  const finals = Object.values(FINALS);
  const positions = Object.values(POSITIONS);
  const book = useNotebook();
  const coach = useCoach();
  const [task,start] = useState<ReturnType<typeof assignment>>(null);
  const [results,setResults] = useState<boolean[]>([]);
  if(!book) return null;
  const daily = positions[dayOf(new Date()) % positions.length];
  const drill = practice !== null && veteran ? finals[practice] : undefined;
  if(drill) return <PracticeMatch title={drill.letters+" · "+drill.name} side={drill.player}
    start={drill.start} drill={drill} onBack={()=>choose(null)}/>;
  if(practice===-1) return <PracticeMatch title={daily.name} side={daily.fen.split(" ")[1]==="w"?"white":"black"}
    start={daily.fen} instructions={daily.hint} onBack={()=>choose(null)}/>;
  const available = assignment(book,new Date());
  const slip = task?.slips[results.length];
  return <>
    <Link className="inline-block py-3 font-bold underline" href="/road-to-gm/town">Back to town</Link>
    {task && slip ? <Lesson key={slip.id} mistake={slip.mistake} coach={coach}
      player={slip.mistake.fen.split(" ")[1]==="w"?"white":"black"}
      title={task.title+" · "+(results.length+1)+" / "+task.slips.length}
      challenge practice isLast={results.length===task.slips.length-1} rated={false}
      onDone={right=>{
        updateNotebook(b=>answerSlip(b,slip.id,right,new Date()));
        setResults([...results,right]);
      }}/> :
      <section className="mx-auto max-w-xl space-y-4 border-2 border-ink bg-paper p-6">
        <h1 className="font-display text-3xl">The Professor’s workshop</h1>
        {task && <p role="status">{task.title} complete · {results.filter(Boolean).length} of {results.length} on the first try. Positions you needed help with return tomorrow.</p>}
        {available ? <>
          <h2 className="text-xl font-bold">{available.title}</h2>
          <p>I found this in {available.games} of your recent games. Try {available.slips.length} of your own positions again. Find the engine’s move. No rating at stake.</p>
          <button className="bg-ink px-4 py-3 font-bold text-paper" onClick={()=>{start(available);setResults([]);}}>Start mission</button>
        </> : <><p>No corrections due. Finish a duel and let the analysis run, or bring a game to your coach.</p><Link href="/coach" className="underline">Visit coach</Link></>}
        <div className="border-t border-ink/30 pt-4">
          <h2 className="font-display text-xl">Market challenge of the day</h2>
          <button className="min-h-11 text-left font-bold underline" onClick={()=>choose(-1)}>{daily.name} &rarr;</button>
        </div>
        {veteran && <section className="rounded bg-[#30221d] p-4 text-[#ffe3a5]">
          <h2 className="font-display text-xl">New Game+ · Title practice</h2>
          <p>Rehearse any final. Only campaign duels award titles.</p>
          {finals.map((f,i)=><button key={f.letters} className="block min-h-11 text-left font-bold underline" onClick={()=>choose(i)}>{f.letters} · {f.name}</button>)}
        </section>}
      </section>}
  </>;
}

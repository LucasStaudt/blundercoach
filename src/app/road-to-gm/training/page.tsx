"use client";

import Link from "next/link";
import { useState } from "react";
import { ActionButton } from "@/components/board/MatchPanel";
import { Panel } from "@/components/ui/Panel";
import { useCoach } from "@/components/coach/useCoach";
import { Lesson } from "@/components/coach/Lesson";
import { useNotebook, updateNotebook } from "@/components/coach/notebookStore";
import { answerSlip } from "@/core/coach/notebook";
import { useProgress } from "@/components/play/useProgress";
import { PracticeMatch } from "@/components/coach/PracticeMatch";
import { FINALS } from "@/core/road/titleMatches";
import { POSITIONS } from "@/core/road/positions";
import { cleared, replayOf } from "@/core/road/road";
import { dayOf } from "@/core/coach/notebook";
import { assignment } from "@/core/road/training";

export default function Training() {
  const road = useProgress()?.road;
  const master=road && cleared(road,"hard");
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
  if(master && practice===-2) return <PracticeMatch title="Master challenge" master onBack={()=>choose(null)}/>;
  if(drill) return <PracticeMatch title={drill.letters+" · "+drill.name} side={drill.player}
    start={drill.start} drill={drill} onBack={()=>choose(null)}/>;
  if(practice===-1) return <PracticeMatch title={daily.name} side={daily.fen.split(" ")[1]==="w"?"white":"black"}
    start={daily.fen} instructions={daily.hint} onBack={()=>choose(null)}/>;
  const available = assignment(book,new Date());
  const slip = task?.slips[results.length];
  return <>
    <Link className="text-link text-paper" href="/road-to-gm/town">Back to town</Link>
    {task && slip ? <Lesson key={slip.id} mistake={slip.mistake} coach={coach}
      player={slip.mistake.fen.split(" ")[1]==="w"?"white":"black"}
      title={task.title+" · "+(results.length+1)+" / "+task.slips.length}
      challenge practice isLast={results.length===task.slips.length-1} rated={false}
      onDone={right=>{
        updateNotebook(b=>answerSlip(b,slip.id,right,new Date()));
        setResults([...results,right]);
      }}/> :
      <Panel className="mx-auto max-w-xl space-y-4 p-5 sm:p-6">
        <h1 className="font-display text-3xl">The Professor’s workshop</h1>
        {master && <div className="space-y-2 rounded-lg bg-[#332640] p-4 text-[#ffe7ab]">
          <h2 className="font-display text-xl">Master challenge</h2>
          <p>Hard campaign complete. Take on a stronger opponent with no hints or takebacks. Choose either color.</p>
          <button className="text-link" onClick={()=>choose(-2)}>Challenge the Master</button>
        </div>}
        {task && <p role="status">{task.title} complete · {results.filter(Boolean).length} of {results.length} on the first try. Positions you needed help with return tomorrow.</p>}
        {available ? <>
          <h2 className="text-xl font-bold">{available.title}</h2>
          <p>I found this in {available.games} of your recent games. Try {available.slips.length} of your own positions again. Find the engine’s move. No rating at stake.</p>
          <ActionButton main onClick={()=>{start(available);setResults([]);}}>Start mission</ActionButton>
        </> : <><p>No corrections due. Finish a duel and let the analysis run, or bring a game to your coach.</p><Link href="/coach" className="action-quiet">Visit your coach</Link></>}
        <div className="border-t border-ink/10 pt-4">
          <h2 className="font-display text-xl">Market challenge of the day</h2>
          <ActionButton onClick={()=>choose(-1)}>{daily.name}</ActionButton>
        </div>
        {veteran && <section className="rounded-lg bg-[#30221d] p-4 text-[#ffe3a5]">
          <h2 className="font-display text-xl">New Game+ · Title practice</h2>
          <p>Rehearse any final. Only campaign duels award titles.</p>
          {finals.map((f,i)=><button key={f.letters} className="block min-h-11 text-left font-bold underline" onClick={()=>choose(i)}>{f.letters} · {f.name}</button>)}
        </section>}
      </Panel>}
  </>;
}

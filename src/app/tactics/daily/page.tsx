"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ActionButton } from "@/components/board/MatchPanel";
import { updateNotebook, readNotebook } from "@/components/coach/notebookStore";
import { updateProgress } from "@/components/play/useProgress";
import { PuzzleBoard } from "@/components/tactics/PuzzleBoard";
import { loadPuzzles } from "@/components/tactics/puzzleBank";
import { Panel } from "@/components/ui/Panel";
import { playedOn, recordDaily } from "@/core/badges/record";
import { dailyFive } from "@/core/tactics/pick";
import type { Puzzle } from "@/core/tactics/puzzle";

interface Run { date: string; puzzles: Puzzle[]; index: number; scores: readonly boolean[] }

export default function DailyRoom() {
  const router = useRouter();
  const [run, setRun] = useState<Run | null>(null);
  const [failed,setFailed] = useState(false);
  const [copied,setCopied] = useState(false);
  useEffect(() => {
    let live = true;
    async function open() {
      const date = new Date().toISOString().slice(0,10);
      const bank = await loadPuzzles();
      if (!live) return;
      const prior = readNotebook().daily;
      const scores = prior?.date === date ? prior.scores : [];
      setRun({date,puzzles:dailyFive(bank,date),index:scores.length,scores});
      setFailed(false);
    }
    void open().catch(()=>{if(live) setFailed(true);});
    return () => {live = false;};
  },[]);
  if (failed) return <Panel className="p-5">Could not open Daily Five. <button className="underline" onClick={()=>location.reload()}>Retry</button></Panel>;
  if (!run) return <p className="text-paper">Setting up today’s five positions…</p>;
  const {date,index,scores,puzzles} = run;
  const score = scores.filter(Boolean).length;
  if (index >= puzzles.length) {
    const ghosts = puzzles.filter(p => p.kind === "ghost").length;
    const spotted = puzzles.filter((p,i) => p.kind === "ghost" && scores[i]).length;
    const missed = spotted < ghosts;
    const text = ["BlunderCoach · Daily Five · " + date, scores.map(s=>s?"🟩":"⬜").join("") + " " + score + "/5", "Can you beat me?"].join("\n");
    return <Panel className="mx-auto max-w-lg p-6">
      <h1 className="font-display text-3xl">Daily Five · {score}/5</h1>
      <p className="mt-3 whitespace-pre-line">{text}</p>
      <ul className="mt-4 font-bold">
        {ghosts < puzzles.length && <li>Winning tactics solved · {score-spotted}/{puzzles.length-ghosts}</li>}
        {ghosts > 0 && <li>Traps avoided · {spotted}/{ghosts}</li>}
      </ul>
      <p className="mt-4 border-2 border-ink bg-board-light p-3">{score === 5 ? "Five clean solves! Try playing Victor without hints." :
        missed ? "Before taking material, check which pieces could take yours in reply." :
        "Look at checks and captures before choosing a quiet move."}</p>
      <ActionButton main onClick={async()=>{
        const share = text+"\n"+location.origin+"/tactics/daily";
        try { await navigator.clipboard.writeText(share); setCopied(true); }
        catch { window.prompt("Copy your score",share); }
      }}>{copied ? "Copied!" : "Copy score and link"}</ActionButton>
      <p className="mt-2 text-base">New set at midnight UTC. Hints count as misses.</p>
      <Link href={score===5?"/road-to-gm/nemesis":"/tactics/twins"} className="mt-4 block font-bold underline">{score===5?"Face Victor":"Try twin positions"}</Link>
    </Panel>;
  }
  return <PuzzleBoard key={date+index} puzzle={puzzles[index]} daily final={index===4}
    score={"Daily Five · "+(index+1)+"/5 · "+score+" right"} change={null}
    onAnswer={(_,right,helped)=>{
      const next = [...scores.slice(0,index),right && !helped];
      updateNotebook(b=>b.daily && (b.daily.date>date || (b.daily.date===date && b.daily.scores.length>index)) ? b : {...b,daily:{date,scores:next}});
      if (next.length===puzzles.length) updateProgress(p=>recordDaily(playedOn(p,Date.now()),date,next.filter(Boolean).length));
      setRun({...run,scores:readNotebook().daily?.date===date ? readNotebook().daily!.scores : next});
    }} onNext={()=>{setRun({...run,index:index+1});window.scrollTo({top:0});}}
    onLeave={()=>router.push("/tactics")}/>;
}

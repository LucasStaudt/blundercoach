"use client";

import Link from "next/link";
import { useState } from "react";
import { Lesson } from "@/components/coach/Lesson";
import { useRivalBook } from "@/components/road/RivalSync";
import { updateNotebook } from "@/components/coach/notebookStore";
import { useCoach } from "@/components/coach/useCoach";
import { useProgress } from "@/components/play/useProgress";
import { LABEL } from "@/core/road/road";
import { BoardPreview } from "@/components/board/BoardPreview";
import { Panel } from "@/components/ui/Panel";
import { weakSpots } from "@/core/coach/focus";
import { QUESTS, recall, trends } from "@/core/coach/rival";
import { solveMemory, type Slip } from "@/core/coach/notebook";
import { SKILL_NAMES, HABIT_NAMES } from "@/core/coach/voices";

export function SideQuest({children}: {children: React.ReactNode}) {
  const book = useRivalBook();
  const progress = useProgress();
  const [attempt, setAttempt] = useState<{ slip: Slip; quest: boolean } | null>(null);
  const [report, setReport] = useState("");
  const coach = useCoach();
  if (!book || !progress) return null;
  const spots = weakSpots(progress.coach, book.trials).map(s => s.kind);
  const rank = (s: Slip) => {
    const index = spots.indexOf(s.mistake.fact.kind);
    return index < 0 ? 20 : index;
  };
  const next = book.slips.filter(s => !book.badges.includes(s.mistake.fact.kind))
    .sort((a,b) => rank(a) - rank(b) || a.streak - b.streak || b.at - a.at)[0];
  if (attempt) {
    const { slip: active, quest } = attempt;
    const kind = active.mistake.fact.kind;
    return <><Lesson title={quest ? QUESTS[kind][0] : "Rematch practice · Victor Knell"} player={active.mistake.fen.split(" ")[1] === "w" ? "white" : "black"}
      challenge isLast rated={false} mistake={active.mistake} coach={coach} practice
      onDone={right => {
        if (right) updateNotebook(b => {
          const solved = solveMemory(b, active.id);
          return !quest || solved.badges.includes(kind) ? solved : {...solved, badges:[...solved.badges,kind]};
        });
        setReport(quest
          ? right ? "Badge earned · " + QUESTS[kind][0] : "Try again without a hint to earn the badge."
          : right ? "Victor crossed that move out of his notebook." : "Try again without help to mark this position solved.");
        setAttempt(null);
        window.scrollTo({top:0});
      }}/>
      <button className="mt-4 min-h-11 font-bold text-paper underline" onClick={()=>setAttempt(null)}>Back to Victor</button>
    </>;
  }
  const recent = book.rivalry.slice(-5).reverse();
  return <div className="mx-auto grid max-w-2xl gap-6">
    {report && <p role="status" className="border-2 border-ink bg-gold p-3 font-bold">{report}</p>}
    {children}
    {recent.length > 0 && <Panel className="p-5">
      <h2 className="font-display text-xl">Recent duels</h2>
      <p className="text-base">Replay a turning point. Solve it on the first try without help to earn Victor’s respect.</p>
      <ol className="mt-3 divide-y-2 divide-ink/20">
        {recent.map((result,index) => {
          const slip = recall(book, result);
          const label = result.outcome === "win" ? "You won" : result.outcome === "draw" ? "Draw" : "Victor won";
          return <li key={result.at + "-" + index} className="flex flex-wrap items-center gap-3 py-3">
            {slip && <div className="w-16 shrink-0 sm:w-20">
              <BoardPreview position={slip.mistake.fen.split(" ")[0]} label="Position before your move"/>
            </div>}
            <div className="min-w-36 flex-1">
              <p className="font-bold">{label} · {result.chapter ? "Chapter " + result.chapter : "Free duel"}</p>
              <p className="text-base">{new Date(result.at).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}
                {slip && (slip.mistake.fen.split(" ")[1] === "w" ? " · White to move" : " · Black to move")}</p>
              {result.matchup && <p className="text-base">{LABEL[result.matchup.mode]} · You {result.matchup.player} vs Victor {result.matchup.victor}</p>}
              {(result.memory?.solved || result.corrected) && <strong className="text-base text-ground">Solved without help</strong>}
            </div>
            {slip && <button className="min-h-11 border-2 border-ink bg-board-light px-3 font-bold hover:bg-gold"
              onClick={()=>{setAttempt({slip, quest:false});window.scrollTo({top:0});}}>
              Retry move {Math.floor(slip.mistake.ply/2)+1}
            </button>}
          </li>;
        })}
      </ol>
    </Panel>}
    <Panel className="p-5">
    <h2 className="font-display text-xl">Side quest · {book.badges.length}/{Object.keys(QUESTS).length} badges</h2>
    {next ? <>
      <p className="mt-2 font-bold">{QUESTS[next.mistake.fact.kind][0]} · {SKILL_NAMES[next.mistake.fact.kind]}</p>
      <p>Fix a move from your own game on the first try without hints. Unrated practice.</p>
      <button className="mt-3 min-h-11 border-2 border-ink bg-gold px-4 font-bold hover:bg-paper" onClick={()=>{setAttempt({slip: next, quest: true});window.scrollTo({top:0});}}>Start quest</button>
    </> : <Link href="/coach#review" className="mt-2 block underline">Review another game to discover new quests</Link>}
  </Panel></div>;
}

export function BlunderDNA() {
  const progress = useProgress();
  const book = useRivalBook();
  if (!progress || !book) return null;
  const trend = trends(progress.coach);
  const top = weakSpots(progress.coach,book.trials)[0];
  return <Panel className="p-5">
    <h2 className="font-display text-2xl">Blunder DNA</h2>
    {top && <p className="my-3 border-2 border-ink bg-board-light p-3"><strong>{top.sure ? "Focus" : "Early clue"} · {SKILL_NAMES[top.kind]}</strong><br/>{HABIT_NAMES[top.kind].advice}</p>}
    {trend ? <>
      <p>Games with each mistake in two groups of {trend.size}, in review order. Up to three key mistakes per game.</p>
      <table className="mt-3 w-full text-left text-base"><thead><tr><th>Pattern</th><th>Earlier</th><th>Latest</th></tr></thead>
        <tbody>{trend.rows.map(r=><tr key={r.kind} className="border-t border-ink/20"><td className="py-2">{HABIT_NAMES[r.kind].name}</td><td>{r.before}/{trend.size}</td><td className="font-bold">{r.now}/{trend.size} {r.now < r.before && "↓"}</td></tr>)}</tbody>
      </table>
      {!trend.rows.length && <p>No major mistakes in these reviews.</p>}
    </> : <p>Review {6-progress.coach.games.length} more {progress.coach.games.length===5?"game":"games"} to compare your earlier and recent mistakes.</p>}
    {book.badges.length > 0 && <div className="mt-3 flex flex-wrap gap-1">{book.badges.map(kind => <span className="border-2 border-ink bg-gold px-2 text-base font-bold" key={kind}>{QUESTS[kind][0]}</span>)}</div>}
    <div className="mt-3 flex flex-wrap gap-4 font-bold underline"><Link href="/coach#review">Review a game</Link><Link href="/road-to-gm/nemesis">Visit Victor</Link><Link href="/coach/past">Play your past self</Link></div>
  </Panel>;
}

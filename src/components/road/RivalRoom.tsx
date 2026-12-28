"use client";

import { GameReview } from "@/components/board/GameReview";

import Link from "next/link";
import { useState } from "react";
import { GameBoard } from "@/components/board/GameBoard";
import { ActionButton, MoveList } from "@/components/board/MatchPanel";
import { GameShell } from "@/components/layout/GameShell";
import { Lesson } from "@/components/coach/Lesson";
import { useTraining } from "@/components/coach/useTraining";
import { savedRival } from "@/components/coach/savedTraining";
import { useRivalBook } from "@/components/road/RivalSync";
import { updateNotebook } from "@/components/coach/notebookStore";
import { useCoach } from "@/components/coach/useCoach";
import { useProgress } from "@/components/play/useProgress";
import { ColorPicker, drawColor, EngineCredit, type ColorChoice } from "@/components/play/SetupChoices";
import { StartingPoint } from "@/components/play/PlayerRating";
import { Panel } from "@/components/ui/Panel";
import { createGame } from "@/core/chess/game";
import { duelResult, rivalGreeting, rivalPlan, turningPointId, turningPointOf, QUESTS } from "@/core/coach/rival";
import { solveMemory } from "@/core/coach/notebook";
import { nextMatchup, victorLevel } from "@/core/coach/matchup";
import { VersusVictor } from "./VersusVictor";
import { SKILL_NAMES } from "@/core/coach/voices";
import { chapterOf, difficultyOf } from "@/core/road/road";
import Image from "next/image";
import victor from "@/assets/people/victor.webp";
import hood from "@/assets/people/victor3.webp";
import crown from "@/assets/people/victor5.webp";
import { SideQuest } from "./SideQuest";

const BACK = "mt-4 inline-block font-bold underline";
export function RivalRoom() {
  const book = useRivalBook();
  const progress = useProgress();
  const coach = useCoach();
  const saved = savedRival.useSaved();
  const [reviewing, setReviewing] = useState(false);
  const [color, setColor] = useState<ColorChoice>("white");
  const chapter = progress?.road.hero ? chapterOf(progress.road) : 0;
  const portrait = chapter >= 5 ? crown : chapter >= 3 ? hood : victor;
  const duel = useTraining(coach, done => {
    const entry = duelResult(done, chapter, Date.now());
    updateNotebook(current => ({ ...current, rivalry: [...current.rivalry, entry].slice(-100) }));
  });
  if (!book || !progress) return <p className="text-paper">Opening the arena…</p>;
  const { training, board, step } = duel;
  const { focus, evidence } = rivalPlan(progress.coach, book);
  const last = book.rivalry.at(-1);
  const name = progress.road.hero?.name;
  const mode = difficultyOf(progress.road);
  const next = nextMatchup(progress.rating?.value ?? 400,book.rivalry,mode,chapter);
  const current = training ?? saved;
  const matchup = current?.matchup ?? (current ? {...next,victor:current.level.rating,mode:"medium" as const} : next);
  const previous = book.rivalry.filter(r=>r.matchup?.mode===matchup.mode).at(training && !duel.playing ? -2 : -1)?.matchup;
  const ratings = <VersusVictor matchup={matchup} name={name} previous={previous}/>;
  const back = <Link href={name ? "/road-to-gm/town" : "/road-to-gm"} className={BACK}>{name ? "Back to town" : "Explore Road To GM"}</Link>;
  if (!training || !board) {
    const wins = book.rivalry.filter(r => r.outcome === "win").length;
    const losses = book.rivalry.filter(r => r.outcome === "loss").length;
    const draws = book.rivalry.length - wins - losses;
    return <SideQuest>
      <Panel className="p-5">
        <div className="flex items-center gap-4">
          <Image src={portrait} alt="" className="rounded-full border-2 border-ink bg-gold w-24 shrink-0 sm:w-32"/>
          <div>
            <p className="font-bold uppercase tracking-widest">Nemesis {chapter > 0 && " / Chapter " + chapter}</p>
            <h1 className="font-display text-3xl sm:text-4xl">Victor Knell</h1>
            <p className="text-base">{last ? <>Your record · {wins}W · {losses}L · {draws}D</> : "First meeting · Unrated"}</p>
          </div>
        </div>
        {progress.rating && ratings}
        <blockquote className="mt-4 border-2 border-ink bg-gold p-3 font-bold">
          {rivalGreeting(book) ?? (evidence ? QUESTS[focus[0]][1] : "I’m Victor. My friends call me Vic. You can call me when you find your rook.")}
        </blockquote>
        <h2 className="mt-4 font-display text-xl">{QUESTS[focus[0]][0]}</h2>
        <p>{evidence?.of === 1 ? "Your coach flagged this in your last game. " : evidence ? "Your coach flagged this in " + evidence.games + " of your last " + evidence.of + " games. " : "Victor is still learning your style. "}
          Your focus is {SKILL_NAMES[focus[0]].toLowerCase()}. Victor looks for chances to test it.</p>
        <p className="mt-2 text-base text-ink-soft">Full chess. No hints or takebacks. Your rating and story are safe. Replay positions stay on this device.</p>
        {saved ? <ActionButton main onClick={() => duel.begin(saved)}>Resume duel</ActionButton> : <>
          {!progress.rating && <StartingPoint>Choose your level for a fair first duel.</StartingPoint>}
          <ColorPicker choice={color} onChoice={setColor}/>
          <ActionButton main disabled={!progress.rating} onClick={() => duel.begin({
            game: createGame(), player: drawColor(color), level: victorLevel(next.victor), matchup:next, focus, stops: [], tests: [],
          })}>{last ? "Play a rematch" : "Challenge Victor"}</ActionButton>
        </>}
        {back}
        <EngineCredit/>
      </Panel>
    </SideQuest>;
  }
  const playing = duel.playing;
  const turningPoint = !playing && turningPointOf(training);
  if (reviewing && turningPoint) return <>
    <Lesson title="Your duel with Victor" player={training.player} isLast rated={false}
      mistake={turningPoint} coach={coach} practice onDone={right => {
        const id = turningPointId(training);
        if (right && id) updateNotebook(b => solveMemory(b, id));
        setReviewing(false);
      }} />
    <button className="mt-4 min-h-11 font-bold text-paper underline" onClick={() => setReviewing(false)}>Back to result</button>
  </>;
  const result = duel.outcome ?? "loss";
  const line = training.tests.at(-1);
  const move = training.game.moves.length;
  const status = step.name === "mine" ? "Your turn" : step.name === "failed" ? "Connection lost" : "Victor is thinking…";
  return <GameShell finished={!playing} strip={<p className="border-2 border-ink bg-gold p-2 font-bold">You {matchup.player} · Victor {matchup.victor} · {playing ? status : "Duel over"}</p>}
    board={<GameBoard {...board} orientation={training.player}/>}
    panel={<Panel className="p-5">
      <div className="flex items-center gap-3"><Image src={portrait} alt="" className="rounded-full border-2 border-ink bg-gold size-16"/><h1 className="font-display text-2xl">Victor Knell</h1></div>
      {ratings}
      {playing ? <>
        <p role="status" className="mt-3 font-bold">{status}</p>
        <p className="mt-3 border-2 border-ink bg-board-light p-3">
          {line?.passed && move % 8 < 3 ? "You saw that coming. Who leaked my notes?" : move < 6 ? "Good luck. I’ve already named your pawns." :
            move < 20 ? "I know a shortcut. It goes through your king." : "I had a plan. Now I have a much more interesting problem."}
        </p>
        {step.name === "failed" && <ActionButton main onClick={duel.retry}>Retry</ActionButton>}
        <ActionButton onClick={duel.stop}>Resign</ActionButton>
      </> : <>
        <h2 role="status" className="mt-4 bg-gold p-3 font-display text-xl">{result === "win" ? "You beat Victor!" : result === "draw" ? "Draw!" : "Victor wins"}</h2>
        <p className="mt-3">{result === "win" ? "Best of three? Five? I have all afternoon." : result === "draw" ? "Half a trophy each. I’ll bring a saw." : "I’ll save you a seat for the rematch."}</p>
        {training.tests.length > 0 && <p>You passed {training.tests.filter(t=>t.passed).length} of {training.tests.length} targeted tests.</p>}
        {turningPoint && <>
          <p className="mt-3 font-bold">{SKILL_NAMES[turningPoint.fact.kind]}</p>
          <p>{coach.explain(turningPoint.fact)}</p>
          <ActionButton onClick={() => {setReviewing(true); window.scrollTo({top:0});}}>Replay move {Math.floor(turningPoint.ply / 2)+1}</ActionButton>
        </>}
        <p className="mt-3 text-base font-bold">Next duel · Victor {next.victor}</p>
        <ActionButton main onClick={duel.close}>Prepare a rematch</ActionButton>
        <Link href="/coach" className={BACK}>Train with {coach.name}</Link>
      </>}
      <div>{back}</div>
      {!playing && <GameReview game={training.game} player={training.player} />}
          <MoveList game={training.game}/>
    </Panel>}/>;
}

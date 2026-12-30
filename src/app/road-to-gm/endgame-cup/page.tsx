"use client";

import Link from "next/link";
import { useState } from "react";
import { GameBoard } from "@/components/board/GameBoard";
import { ActionButton, MatchPanel, MatchStrip, TurnStatus } from "@/components/board/MatchPanel";
import { useMatch } from "@/components/board/useMatch";
import { GameShell } from "@/components/layout/GameShell";
import { useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { duelOutcomeOf, withoutGivingPromotion } from "@/core/chess/duel";
import type { Outcome } from "@/core/chess/game";
import { nearestLevel } from "@/core/engine/levels";
import { CUPS, FINALS } from "@/core/road/titleMatches";
import { writePoints } from "@/core/road/tournament";

const rounds = [CUPS.vance!.rounds[0], CUPS.vance!.rounds[1], FINALS.penny!];
const points = { win: 1, draw: 0.5, loss: 0 };
const labels = { win: "Win", draw: "Draw", loss: "Loss" };
const total = (results: Outcome[]) => results.reduce((sum, result) => sum + points[result], 0);

export default function EndgameCup() {
  const [results, setResults] = useState<Outcome[]>([]);
  if (results.length < rounds.length) {
    return <CupRound key={results.length} index={results.length} score={total(results)}
      finish={result => setResults([...results, result])} />;
  }
  const score = total(results);
  return <Panel className="mx-auto max-w-lg p-5">
    <h1 className="font-display text-2xl">{score >= 2 ? "Endgame Cup champion!" : "Endgame Cup results"}</h1>
    <p className="my-3 font-bold">{writePoints(score)} / 3 · Unrated</p>
    <ol className="divide-y divide-ink/10">
      {results.map((result,i) => <li key={i} className="flex justify-between gap-2 py-3">
        <span>{i+1}. {rounds[i].name}</span><strong>{labels[result]}</strong>
      </li>)}
    </ol>
    <Link href="/road-to-gm/town" className="action-main mt-4">Return to town</Link>
    <ActionButton onClick={() => setResults([])}>Play another cup</ActionButton>
  </Panel>;
}

function CupRound({ index, score, finish }: { index: number; score: number; finish: (result: Outcome) => void }) {
  const progress = useProgress();
  const drill = rounds[index];
  const level = nearestLevel(progress?.rating?.value ?? 800);
  const match = useMatch({
    opponent: level.sight,
    start: drill.start,
    judge: game => duelOutcomeOf(drill, game),
    sift: (fen, moves) => withoutGivingPromotion(drill, fen, moves),
  });
  const result = match.outcome;
  const title = `Endgame Cup · ${index + 1}/3`;
  const tally = `Score ${writePoints(score + (result ? points[result] : 0))} · 2 points to win the cup`;
  return <GameShell
    strip={match.phase !== "setup" && <MatchStrip match={match} name={title} result={result ? labels[result] : ""} />}
    board={<GameBoard {...match.board} orientation={drill.player} />}
    panel={match.phase === "setup" ? <Panel className="p-5">
      <p className="text-sm font-semibold text-lagoon">{title}</p>
      <h1 className="mt-1 font-display text-2xl">{drill.name}</h1>
      <p className="my-3">{drill.rule}</p>
      <p className="note">{tally}</p>
      <p className="mt-3 text-sm text-ink-soft">Unrated · Win 1, draw ½, loss 0. Leaving ends this cup.</p>
      <ActionButton main onClick={() => match.begin(drill.player)}>Start round</ActionButton>
      <Link className="action-quiet mt-2" href="/road-to-gm/town">Leave cup</Link>
    </Panel> : <MatchPanel match={match} title={title} subtitle={tally}
      status={result ? <strong>{labels[result]} · {writePoints(points[result])} / 1</strong> : <TurnStatus myTurn={match.myTurn} />}
      next={result && <ActionButton main onClick={() => finish(result)}>
        {index + 1 === rounds.length ? "See cup results" : "Next round"}
      </ActionButton>}>
      <p className="mt-3">{drill.rule}</p>
      {match.playing && <ActionButton onClick={match.resign}>Resign round</ActionButton>}
    </MatchPanel>} />;
}

"use client";

import { useState } from "react";
import { GameBoard } from "@/components/board/GameBoard";
import { useMatch } from "@/components/board/useMatch";
import { ActionButton, MatchPanel, MatchStrip, TurnStatus } from "@/components/board/MatchPanel";
import { GameShell } from "@/components/layout/GameShell";
import { ColorPicker, drawColor, EngineCredit, type ColorChoice } from "@/components/play/SetupChoices";
import { useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { duelOutcomeOf, type Duel } from "@/core/chess/duel";
import { engineMoveOf, outcomeOf, playNotation, type Color } from "@/core/chess/game";
import { masterSight } from "@/core/road/difficulty";
import { nearestLevel } from "@/core/engine/levels";
import { rememberedMove, type pastSnapshot } from "@/core/coach/rival";

interface Props {
  title: string;
  start?: string;
  drill?: Pick<Duel,"player"|"goal"> & {rule:string};
  instructions?: string;
  master?: boolean;
  side?: Color;
  past?: NonNullable<ReturnType<typeof pastSnapshot>>;
  onBack: () => void;
}

export function PracticeMatch({ title, start, side, past, drill, instructions, master, onBack }: Props) {
  const progress = useProgress();
  const [choice, setChoice] = useState<ColorChoice>("white");
  const level = nearestLevel(past?.rating ?? progress?.rating?.value ?? 800);
  const match = useMatch({
    opponent: master ? masterSight : level.sight, start, judge: drill ? game=>duelOutcomeOf(drill,game) : outcomeOf,
    repertoire(game) {
      const san = past && rememberedMove(past.lines, game);
      const played = san && playNotation(game, san)?.moves.at(-1);
      return played ? engineMoveOf(played) : undefined;
    },
  });
  const result = match.outcome === "win" ? "You won!" : match.outcome === "loss" ? "You lost" : "Draw";
  return <GameShell
    strip={match.phase !== "setup" && <MatchStrip match={match} name={title} result={result}/>}
    board={<GameBoard key={match.round} {...match.board} orientation={match.phase === "setup" ? side ?? (choice === "black" ? "black" : "white") : match.player}/>}
    panel={match.phase === "setup" ? <Panel className="p-5">
      <h1 className="font-display text-2xl">{title}</h1>
      <p className="mt-2">{master?"Master challenge · No takebacks":"Unrated · "+level.name+" ("+level.rating+")"}</p>
      {past && <p className="mt-2">Your old rating was {past.rating}. The bot uses your most common replies from {past.lines.length} archived openings when possible, then plays at the nearest level. This is an approximation.</p>}
      {drill || instructions ? <p className="mt-2">{drill?.rule ?? instructions}</p> : side ? <p className="mt-2">Continue as {side} after your correction. Your original game is safe.</p> : <ColorPicker choice={choice} onChoice={setChoice}/>}
      <ActionButton main onClick={()=>match.begin(side ?? drawColor(choice))}>Start practice</ActionButton>
      <ActionButton onClick={onBack}>Back</ActionButton><EngineCredit/>
    </Panel> : <MatchPanel match={match} title={title} subtitle="Unrated practice"
      status={match.playing ? <TurnStatus myTurn={match.myTurn}/> : <strong>{result}</strong>}>
      <ActionButton onClick={onBack}>{drill || instructions ? "Back to workshop" : past ? "Back to snapshots" : "Return to lesson"}</ActionButton>
      {match.playing ? !master && <ActionButton onClick={match.takeBack} disabled={!match.canTakeBack}>Take back</ActionButton>
        : <ActionButton main onClick={match.reset}>Play again</ActionButton>}
    </MatchPanel>}/>;
}

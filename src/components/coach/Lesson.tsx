"use client";

import { useState } from "react";
import { GameBoard } from "@/components/board/GameBoard";
import { ActionButton } from "@/components/board/MatchPanel";
import { GameShell } from "@/components/layout/GameShell";
import { Panel } from "@/components/ui/Panel";
import { createGame, legalMoves, parseEngineMove, playMove, type Color, type MoveInput } from "@/core/chess/game";
import type { Mistake } from "@/core/coach/analysis";
import { ideaOfMove } from "@/core/coach/hints";
import type { Coach } from "@/core/coach/voices";
import { HelpSteps, MAX_HINTS } from "./HelpSteps";

interface LessonProps {
  mistake: Mistake;
  coach: Coach;
  player: Color;
  title: string;
  /** De qual partida veio, quando há mais de uma. */
  source?: string;
  isLast: boolean;
  /** Se a resposta desta posição ainda pode mexer no rating. */
  rated: boolean;
  /** `solved` só quando acertou de primeira e sem ajuda. */
  onDone: (solved: boolean, helped: boolean) => void;
}

type Step = "story" | "trying" | "solved" | "shown";

/** Um erro: primeiro o que aconteceu, depois a pessoa tenta outro lance na mesma posição. */
export function Lesson({ mistake, coach, player, title, source, isLast, rated, onDone }: LessonProps) {
  const [step, setStep] = useState<Step>("story");
  const [misses, setMisses] = useState(0);
  const [missed, setMissed] = useState("");
  const [hints, setHints] = useState(0);
  /** O que o treinador disse por último: a dica ou o comentário do erro. */
  const [hinting, setHinting] = useState(false);
  const idea = ideaOfMove(mistake.fen, mistake.good[0]);
  const helped = hints > 0 || step === "shown";
  const [answer, setAnswer] = useState<MoveInput | null>(null);
  const before = createGame(mistake.fen);
  const { from, to, notation } = mistake.played;
  const moves = legalMoves(before);
  const played = playMove(before, answer ?? moves.find((move) => sameMove(move, mistake)) ?? { from, to });
  const shown = step === "trying" ? before : (played ?? before);

  function attempt(move: MoveInput) {
    if (mistake.good.includes(`${move.from}${move.to}${move.promotion ?? ""}`)) {
      setAnswer(move);
      setStep("solved");
    } else {
      setHinting(false);
      setMisses((count) => count + 1);
      setMissed(playMove(before, move)?.moves[0].notation ?? "");
    }
  }

  function reveal() {
    setAnswer(parseEngineMove(mistake.good[0]));
    setStep("shown");
  }

  const number = Math.floor(mistake.ply / 2) + 1;
  const best = answer && played?.moves[0].notation;
  return (
    <GameShell
      board={
        <GameBoard
          fen={shown.fen}
          orientation={player}
          moves={step === "trying" ? moves : []}
          lastMove={shown.moves[0]}
          onMove={attempt}
          hint={step === "trying" && hints === MAX_HINTS ? [idea.from] : []}
          arrow={step === "shown" ? idea : null}
        />
      }
      panel={
        <Panel className="p-5">
          <p className="text-base text-ink-soft">{title}</p>
          {source && <p className="text-base break-words text-ink-soft">{source}</p>}
          <h1 className="font-display text-2xl">
            Move {number}: {notation}
          </h1>
          <div aria-live="polite" className="mt-3 border-2 border-ink bg-board-light p-3">
            <strong className="block">{coach.name}</strong>
            {step === "story" && <p>{coach.explain(mistake.fact)}</p>}
            {step === "trying" && (
              <p>
                {hinting
                  ? hints === MAX_HINTS
                    ? `It's this ${idea.piece}. Where should it go?`
                    : coach.hint(idea)
                  : misses === 0
                    ? "Here's the position before your move. What would you play now?"
                    : `${missed}? ${coach.wrong}`}
              </p>
            )}
            {step === "solved" && (
              <p>
                {coach.right} You found {best}.
              </p>
            )}
            {step === "shown" && (
              <p>
                {best} was the move to look for. {coach.reason(idea)}
              </p>
            )}
          </div>
          {step === "story" && (
            <ActionButton onClick={() => setStep("trying")} main>
              Try it again
            </ActionButton>
          )}
          {step === "trying" && (
            <HelpSteps
              hints={hints}
              onHint={() => {
                setHints(hints + 1);
                setHinting(true);
              }}
              onShow={reveal}
              helped={helped}
              cost={rated ? "With help, this position won't change your coach rating." : ""}
            />
          )}
          {step === "trying" && <ActionButton onClick={() => setStep("story")}>Read what happened</ActionButton>}
          {(step === "solved" || step === "shown") && (
            <ActionButton onClick={() => onDone(step === "solved" && misses === 0 && !helped, helped)} main>
              {isLast ? "Finish" : "Next mistake"}
            </ActionButton>
          )}
        </Panel>
      }
    />
  );
}

function sameMove(move: MoveInput, { played, fen }: Mistake) {
  if (move.from !== played.from || move.to !== played.to) return false;
  return playMove(createGame(fen), move)?.moves[0].notation === played.notation;
}

"use client";

import { GameReview } from "@/components/board/GameReview";

import { useState } from "react";
import { GameBoard } from "@/components/board/GameBoard";
import { ActionButton, MoveList } from "@/components/board/MatchPanel";
import { drawColor, type ColorChoice } from "@/components/play/SetupChoices";
import { useProgress } from "@/components/play/useProgress";
import { GameShell } from "@/components/layout/GameShell";
import { Panel } from "@/components/ui/Panel";
import { createGame, parseEngineMove, type MoveInput } from "@/core/chess/game";
import { THOUGHTS } from "@/core/coach/notebook";
import { weakSpots } from "@/core/coach/focus";
import { levelFor, type Effort } from "@/core/coach/training";
import { THOUGHT_NAMES, type Coach } from "@/core/coach/voices";
import { HelpSteps, MAX_HINTS } from "./HelpSteps";
import { readNotebook } from "./notebookStore";
import { savedTraining } from "./savedTraining";
import { TrainingReport } from "./TrainingReport";
import { TrainingSetup, type FocusChoice } from "./TrainingSetup";
import { useCoach } from "./useCoach";
import { useTraining, type Step } from "./useTraining";

/** Quantos pontos fracos testar na mesma partida. */
const SPOTS = 3;

/** A partida contra o treinador, da escolha ao resumo. */
export function TrainingGame() {
  const coach = useCoach();
  const progress = useProgress();
  const saved = savedTraining.useSaved();
  const lesson = useTraining(coach);
  const [choice, setChoice] = useState<ColorChoice>("white");
  const [effort, setEffort] = useState<Effort>("even");
  const [focus, setFocus] = useState<FocusChoice>("coach");
  const { training, step, said, plan, playing, board } = lesson;

  function start() {
    const rating = progress?.rating;
    if (!progress || !rating) return;
    const spots = weakSpots(progress.coach, readNotebook().trials).map(({ kind }) => kind);
    lesson.begin({
      player: drawColor(choice),
      level: levelFor(rating.value, effort),
      focus: focus === "coach" ? spots.slice(0, SPOTS) : [focus],
      game: createGame(),
      stops: [],
      tests: [],
    });
  }

  if (!training || !board) {
    return (
      <TrainingSetup
        coach={coach}
        progress={progress}
        saved={saved}
        choice={choice}
        effort={effort}
        focus={focus}
        onChoice={setChoice}
        onEffort={setEffort}
        onFocus={setFocus}
        onStart={start}
        onResume={lesson.begin}
      />
    );
  }

  const status = STATUS[step.name](coach);
  const help = step.name === "mine" || step.name === "retrying" ? step.help : null;
  return (
    <GameShell
      strip={
        <div className="flex min-h-11 items-stretch border-2 border-ink bg-paper leading-tight">
          <strong className="flex min-w-0 flex-1 items-center px-3 font-display text-base font-normal">{coach.name}</strong>
          <span className={`flex shrink-0 items-center border-l-2 border-ink px-3 text-base font-bold ${step.name === "coach" ? "" : "bg-gold"}`}>
            {status}
          </span>
        </div>
      }
      board={
        <GameBoard
          key={training.player}
          {...board}
          orientation={training.player}
          hint={help?.shows === "piece" ? [help.idea.from] : []}
          arrow={help?.shows === "move" ? help.idea : refutation(step)}
        />
      }
      panel={
        <Panel className="p-5">
          <h1 className="font-display text-2xl max-md:sr-only">
            {playing ? `Playing ${coach.name}` : "Lesson over"}
          </h1>
          {playing ? (
            <>
              <p className="text-base text-ink-soft max-md:hidden">{status}. A lesson, so no rating changes.</p>
              <Speech coach={coach} step={step} said={said} />
              {step.name === "stopped" && (
                <>
                  {step.thought ? null : (
                    <fieldset className="mt-3">
                      <legend className="font-bold">What happened in your head?</legend>
                      <div className="mt-1 grid grid-cols-2 gap-1.5">
                        {THOUGHTS.map((thought) => (
                          <button
                            key={thought}
                            type="button"
                            onClick={() => lesson.think(thought)}
                            className="min-h-11 border-2 border-ink px-2 py-1 text-left text-base leading-tight font-bold hover:bg-board-light"
                          >
                            {THOUGHT_NAMES[thought].asked}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  )}
                  <ActionButton onClick={lesson.tryAgain} main>
                    Take it back
                  </ActionButton>
                  <ActionButton onClick={lesson.keep}>Keep my move</ActionButton>
                </>
              )}
              {step.name === "failed" && (
                <ActionButton onClick={lesson.retry} main>
                  Try again
                </ActionButton>
              )}
              {(step.name === "mine" || step.name === "retrying") && (
                <HelpSteps
                  hints={!help ? 0 : help.shows === "idea" ? 1 : MAX_HINTS}
                  onHint={() => lesson.askHelp(false)}
                  onShow={() => lesson.askHelp(true)}
                  helped={help !== null}
                  cost=""
                />
              )}
              {plan && step.name === "mine" && !help && training.game.moves.length >= 5 && training.game.moves.length % 6 < 2 && (
                <p className="mt-3 border-l-4 border-gold pl-3 font-bold">Before moving, what could their last piece attack next? Find one reply to your candidate move.</p>
              )}
              {plan && step.name === "mine" && !help && (
                <details key={training.game.moves.length} className="mt-3 border-2 border-ink px-3 py-2">
                  <summary className="font-bold">Check my read of your last move</summary>
                  <p className="mt-1">{coach.training.plan(plan)}</p>
                </details>
              )}
              {step.name === "mine" && (
                <div className="grid grid-cols-2 gap-2 text-base">
                  <ActionButton onClick={lesson.takeBack} disabled={!lesson.canTakeBack}>
                    Take back
                  </ActionButton>
                  <ActionButton onClick={lesson.stop}>End lesson</ActionButton>
                </div>
              )}
            </>
          ) : (
            <TrainingReport coach={coach} training={training} outcome={lesson.outcome} onAgain={lesson.close} />
          )}
          {!playing && <GameReview game={training.game} player={training.player} />}
          <MoveList game={training.game} />
        </Panel>
      }
    />
  );
}

const STATUS: Record<Step["name"], (coach: Coach) => string> = {
  mine: () => "Your turn",
  checking: () => "Looking at your move…",
  stopped: ({ name }) => `${name} stopped the game`,
  retrying: () => "Find a better move",
  coach: () => "Thinking…",
  failed: () => "Something went wrong",
  over: () => "Lesson over",
};

/** O erro foi deixar passar uma chance. Aí a resposta do adversário não explica nada. */
function isMissed({ study }: Step & { name: "stopped" }) {
  return study.mistake.fact.kind.startsWith("missed-");
}

/** O lance do adversário que mostra o erro. */
function refutation(step: Step): MoveInput | null {
  return step.name === "stopped" && step.study.reply && !isMissed(step) ? parseEngineMove(step.study.reply) : null;
}

function Speech({ coach, step, said }: { coach: Coach; step: Step; said: string }) {
  const lines = speech(coach, step, said);
  return (
    <div aria-live="polite" className="mt-3 border-2 border-ink bg-board-light p-3 max-md:mt-0 md:min-h-28">
      <strong className="block">{coach.name}</strong>
      {lines.map((line) => (
        <p key={line} className="not-last:mb-2">
          {line}
        </p>
      ))}
    </div>
  );
}

function speech(coach: Coach, step: Step, said: string): string[] {
  if (step.name === "failed") return ["I lost my train of thought. Check your connection, and let's try again."];
  if (step.name === "stopped") {
    const { thought, missedThought } = coach.training;
    const answers = isMissed(step) ? missedThought : thought;
    const why = `${coach.training.stop} ${coach.explain(step.study.mistake.fact)}`;
    return step.thought ? [why, answers[step.thought]] : [why];
  }
  if (step.name === "mine" || step.name === "retrying") {
    const { help } = step;
    if (help?.shows === "idea") return [coach.hint(help.idea)];
    if (help?.shows === "piece") return [`It's this ${help.idea.piece}. Where should it go?`];
    if (help?.shows === "move") return [`I'd play ${help.idea.from} to ${help.idea.to}. ${coach.reason(help.idea)}`];
  }
  if (step.name === "retrying") {
    return [step.missed ? `${step.missed}? ${coach.wrong}` : "We're back before your move. What would you play now?"];
  }
  if (said) return [said];
  return [step.name === "mine" ? "Your move." : step.name === "checking" ? "Let me look at that…" : "Let me think…"];
}

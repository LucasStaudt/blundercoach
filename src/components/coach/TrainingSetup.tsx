"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ActionButton } from "@/components/board/MatchPanel";
import { StartingPoint } from "@/components/play/PlayerRating";
import { ColorPicker, EngineCredit, OPTION, type ColorChoice } from "@/components/play/SetupChoices";
import { Panel } from "@/components/ui/Panel";
import { StickyAction } from "@/components/ui/StickyAction";
import type { FactKind } from "@/core/coach/facts";
import { TESTABLE, weakSpots } from "@/core/coach/focus";
import type { Effort, Training } from "@/core/coach/training";
import { SKILL_NAMES, type Coach } from "@/core/coach/voices";
import type { Progress } from "@/core/progress/progress";
import { CoachChoice } from "./CoachChoice";
import { useNotebook } from "./notebookStore";

/** "coach" deixa o treinador escolher pelo que ele sabe da pessoa. */
export type FocusChoice = FactKind | "coach";

const EFFORTS: { value: Effort; name: string }[] = [
  { value: "easier", name: "Easier" },
  { value: "even", name: "Like me" },
  { value: "harder", name: "Harder" },
];

interface TrainingSetupProps {
  coach: Coach;
  progress: Progress | null;
  saved: Training | null;
  choice: ColorChoice;
  effort: Effort;
  focus: FocusChoice;
  onChoice: (choice: ColorChoice) => void;
  onEffort: (effort: Effort) => void;
  onFocus: (focus: FocusChoice) => void;
  onStart: () => void;
  onResume: (saved: Training) => void;
}

/** Antes da partida-treino: o que o treinador quer testar, a cor e a força. */
export function TrainingSetup(props: TrainingSetupProps) {
  const { coach, progress, saved, choice, effort, focus, onChoice, onEffort, onFocus, onStart, onResume } = props;
  const notebook = useNotebook();
  const spots = progress && notebook ? weakSpots(progress.coach, notebook.trials) : [];
  return (
    <div className="mx-auto max-w-2xl">
      <Panel className="p-5">
        <Link href="/coach" className="text-base font-bold underline">
          Back to Coach
        </Link>
        <h1 className="mt-1 font-display text-3xl">Play {coach.name}</h1>
        <p className="mt-1">
          {coach.name} looks for the positions that give you trouble. When you slip, the game stops, you see why, and you
          take the move back. It&apos;s a lesson, so no rating changes.
        </p>
        {saved && (
          <div className="mt-3 border-2 border-ink bg-board-light p-3">
            <p>You have an unfinished lesson, at move {Math.floor(saved.game.moves.length / 2) + 1}.</p>
            <ActionButton onClick={() => onResume(saved)} main>
              Continue
            </ActionButton>
          </div>
        )}
        {progress && !progress.rating && (
          <StartingPoint>So {coach.name} can play at your level. You can&apos;t get this wrong, it adjusts later.</StartingPoint>
        )}
        <label className="mt-4 block font-bold">
          What should {coach.name} test?
          <select
            value={focus}
            onChange={(event) => onFocus(event.target.value as FocusChoice)}
            className="mt-1 block min-h-12 w-full border-2 border-ink bg-paper px-3 font-medium"
          >
            <option value="coach">Let {coach.name} choose</option>
            {TESTABLE.map((kind) => (
              <option key={kind} value={kind}>
                {SKILL_NAMES[kind]}
              </option>
            ))}
          </select>
        </label>
        {focus === "coach" && progress && <p className="mt-1 text-base">{planText(coach, spots)}</p>}
        <ColorPicker choice={choice} onChoice={onChoice} />
        <fieldset className="mt-4">
          <legend className="font-bold">How strong should {coach.name} play?</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {EFFORTS.map(({ value, name }) => (
              <Option key={value} name="effort" checked={value === effort} onChange={() => onEffort(value)}>
                {name}
              </Option>
            ))}
          </div>
        </fieldset>
        <details className="mt-4">
          <summary className="font-bold">Change your coach</summary>
          <CoachChoice />
        </details>
        <EngineCredit />
        <StickyAction>
          <ActionButton onClick={onStart} disabled={!progress?.rating} main={!saved}>
            Start the lesson
          </ActionButton>
        </StickyAction>
      </Panel>
    </div>
  );
}

function Option({ children, ...input }: { children: ReactNode; name: string; checked: boolean; onChange: () => void }) {
  return (
    <label className={`${OPTION} py-2 text-center text-base font-bold`}>
      <input type="radio" className="sr-only" {...input} />
      {children}
    </label>
  );
}

function planText({ name }: Coach, spots: ReturnType<typeof weakSpots>) {
  const [first] = spots;
  if (!first) return `${name} doesn't know your game yet, so this one is just to see how you play.`;
  const skill = SKILL_NAMES[first.kind].toLowerCase();
  return first.sure
    ? `The plan today: ${skill}. It went wrong in ${first.games} of your last ${first.of} games.`
    : `A first guess: ${skill}. ${name} has only seen ${first.of} ${first.of === 1 ? "game" : "games"} of yours.`;
}

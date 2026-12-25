"use client";

import { ActionButton } from "@/components/board/MatchPanel";
import { Panel } from "@/components/ui/Panel";
import { StickyAction } from "@/components/ui/StickyAction";
import type { TimeControl } from "@/core/chess/clock";
import type { Color } from "@/core/chess/game";
import { LEVELS, type Level } from "@/core/engine/levels";
import type { Progress } from "@/core/progress/progress";
import { Marks } from "./Marks";
import { PlayerRating } from "./PlayerRating";
import type { SavedMatch } from "./savedMatch";

export type ColorChoice = Color | "random";

const COLOR_CHOICES: { value: ColorChoice; name: string }[] = [
  { value: "white", name: "White" },
  { value: "random", name: "Random" },
  { value: "black", name: "Black" },
];

const CONTROLS: { name: string; control: TimeControl | null }[] = [
  { name: "None", control: null },
  { name: "5 min", control: { minutes: 5, increment: 0 } },
  { name: "10 min", control: { minutes: 10, increment: 0 } },
  { name: "15+10", control: { minutes: 15, increment: 10 } },
];

interface PlaySetupProps {
  level: Level;
  choice: ColorChoice;
  /** Null até o navegador ler o que está salvo. */
  progress: Progress | null;
  saved: SavedMatch | null;
  control: TimeControl | null;
  onControl: (control: TimeControl | null) => void;
  onResume: (saved: SavedMatch) => void;
  onLevel: (level: Level) => void;
  onChoice: (choice: ColorChoice) => void;
  onStart: () => void;
}

/** Antes da partida: rating, adversário, cor das peças e relógio. */
export function PlaySetup(props: PlaySetupProps) {
  const { level, choice, progress, saved, control } = props;
  const { onLevel, onChoice, onControl, onResume, onStart } = props;
  return (
    <Panel className="p-5">
      <h1 className="font-display text-3xl">Play</h1>
      {saved && (
        <div className="mt-3 border-2 border-ink bg-board-light p-3">
          <p>
            You have an unfinished game against <strong>{saved.level.name}</strong>. Starting a new one counts as
            resigning it.
          </p>
          <ActionButton onClick={() => onResume(saved)} main>
            Continue
          </ActionButton>
        </div>
      )}
      {progress && <PlayerRating progress={progress} />}
      <fieldset className="mt-3">
        <legend className="font-bold">Opponent</legend>
        <p className="text-base text-ink-soft">Win with few mistakes to earn 3 pawns.</p>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {LEVELS.map((option) => (
            <label
              key={option.id}
              className={`${OPTION} grid min-h-12 grid-cols-[1fr_auto] items-center gap-x-1 px-2 py-1 leading-tight`}
            >
              <input
                type="radio"
                name="opponent"
                className="sr-only"
                checked={option.id === level.id}
                onChange={() => onLevel(option)}
              />
              <strong className="col-span-2">{option.name}</strong>
              <span className="text-base">
                <span className="sr-only">about </span>
                {option.rating}
              </span>
              <Marks count={progress?.marks[option.id]} />
            </label>
          ))}
        </div>
        <p className="mt-2 text-base text-ink-soft">
          Estimated ratings, on the Chess.com scale. We will adjust them as people play.
        </p>
      </fieldset>
      <fieldset className="mt-4">
        <legend className="font-bold">Your pieces</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {COLOR_CHOICES.map(({ value, name }) => (
            <label key={value} className={`${OPTION} py-2 text-center text-base font-bold`}>
              <input
                type="radio"
                name="color"
                className="sr-only"
                checked={value === choice}
                onChange={() => onChoice(value)}
              />
              {name}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-4">
        <legend className="font-bold">Clock</legend>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {CONTROLS.map(({ name, control: option }) => (
            <label key={name} className={`${OPTION} py-2 text-center text-base font-bold`}>
              <input
                type="radio"
                name="clock"
                className="sr-only"
                checked={option === control}
                onChange={() => onControl(option)}
              />
              {name}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-3 text-base text-ink-soft">
        Your opponent runs on{" "}
        <a className="underline" href="https://github.com/nmrugg/stockfish.js">
          Stockfish
        </a>
        , free software under the{" "}
        <a className="underline" href="/engine/licenca-gpl.txt">
          GPL license
        </a>
        .
      </p>
      <StickyAction>
        <p aria-live="polite" className="mt-2 text-base leading-tight">
          <strong>{level.name}:</strong> {level.description}
        </p>
        <div className="-mt-2">
          <ActionButton onClick={onStart} main={!saved}>
            Start game
          </ActionButton>
        </div>
      </StickyAction>
    </Panel>
  );
}

const OPTION =
  "cursor-pointer border-2 border-ink hover:bg-board-light has-checked:bg-gold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink";

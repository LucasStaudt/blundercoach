"use client";

import Link from "next/link";
import { ActionButton } from "@/components/board/MatchPanel";
import { Panel } from "@/components/ui/Panel";
import { StickyAction } from "@/components/ui/StickyAction";
import type { TimeControl } from "@/core/chess/clock";
import type { Level } from "@/core/engine/levels";
import type { Progress } from "@/core/progress/progress";
import { BotPicker } from "./BotPicker";
import { PlayerRating } from "./PlayerRating";
import type { SavedMatch } from "./savedMatch";
import { ColorPicker, EngineCredit, type ColorChoice } from "./SetupChoices";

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
        <div className="note mt-3">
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
      <BotPicker level={level} marks={progress?.marks} onLevel={onLevel} />
      <ColorPicker choice={choice} onChoice={onChoice} />
      <Link href="/pieces" className="text-link mt-1">
        Change how your pieces look
      </Link>
      <fieldset className="mt-4">
        <legend className="font-bold">Clock</legend>
        <div className="segments mt-2">
          {CONTROLS.map(({ name, control: option }) => (
            <label key={name}>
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
      <EngineCredit />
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

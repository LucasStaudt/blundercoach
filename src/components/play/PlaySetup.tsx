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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-3xl">Play</h1>
        <Link className="rounded-lg bg-harbor px-4 py-3 font-bold text-white hover:bg-lagoon" href="/play/online">Play online · 5 + 0</Link>
      </div>
      {saved && (
        <div className="mt-3 rounded-xl bg-amber-50 p-3 text-amber-950">
          <p>
            You have an unfinished game against <strong>{saved.level.name}</strong>. Starting a new one counts as
            resigning it.
          </p>
          <ActionButton onClick={() => onResume(saved)} main>
            Continue
          </ActionButton>
        </div>
      )}
      {progress && !progress.rating && <details className="mt-2 rounded-lg bg-sky-50 px-3 pb-1">
        <summary className="py-3 font-semibold text-sky-950">Unrated · Set your starting rating</summary>
        <PlayerRating progress={progress} />
      </details>}
      {progress?.rating && <PlayerRating progress={progress} />}
      <BotPicker level={level} marks={progress?.marks} onLevel={onLevel} />
      <details className="mt-3 rounded-lg bg-slate-50 px-3 open:pb-3">
        <summary className="py-3 font-semibold">Settings · <span className="capitalize">{choice}</span> · {control ? CONTROLS.find(item => item.control?.minutes === control.minutes)?.name : "No clock"}</summary>
        <ColorPicker choice={choice} onChoice={onChoice} />
        <Link href="/pieces" className="text-link mt-1">
          Change how your pieces look
        </Link>
        <fieldset className="mt-3">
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
      </details>
      <StickyAction>
        <p aria-live="polite" className="mt-2 text-sm leading-snug">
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

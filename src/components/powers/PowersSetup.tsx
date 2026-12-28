"use client";

import type { ReactNode } from "react";
import { ActionButton } from "@/components/board/MatchPanel";
import { RatingBox, StartingPoint } from "@/components/play/PlayerRating";
import { ColorPicker, OpponentChoice, OPTION, type ColorChoice } from "@/components/play/SetupChoices";
import { Panel } from "@/components/ui/Panel";
import { StickyAction } from "@/components/ui/StickyAction";
import { CHARGES, ELEMENTS, type Element } from "@/core/elements/elements";
import { MAP_EVENTS, type MapEventKind } from "@/core/elements/map";
import type { Level } from "@/core/engine/levels";
import type { Progress } from "@/core/progress/progress";
import { ElementIcon, EventIcon } from "./elementArt";
import { ElementDemo } from "./ElementDemo";
import { ELEMENT_TEXT, EVENT_TEXT, POWER_RULES } from "./powerText";
import type { SavedPowers } from "./savedPowers";

interface PowersSetupProps {
  level: Level;
  choice: ColorChoice;
  element: Element;
  /** O elemento que o adversário tirou. Null até o navegador sortear. */
  theirs: Element | null;
  shown: Element | MapEventKind;
  /** Null até o navegador ler o que está salvo. */
  progress: Progress | null;
  saved: SavedPowers | null;
  onLevel: (level: Level) => void;
  onChoice: (choice: ColorChoice) => void;
  onElement: (element: Element) => void;
  /** O que o tabuleiro ao lado deve demonstrar. */
  onShow: (show: Element | MapEventKind) => void;
  onResume: (saved: SavedPowers) => void;
  onStart: () => void;
}

/** Antes da partida: o elemento, o que o tabuleiro faz, o adversário e a cor das peças. */
export function PowersSetup(props: PowersSetupProps) {
  const { level, choice, element, theirs, shown, progress, saved } = props;
  const { onLevel, onChoice, onElement, onShow, onResume, onStart } = props;
  return (
    <Panel className="p-5">
      <h1 className="font-display text-3xl">Powers</h1>
      <p className="mt-1 leading-snug">Chess on a living board. Pick an element, and watch your step.</p>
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
      {/* No celular não há tabuleiro ao lado, então a demonstração vem aqui. */}
      <div className="mx-auto mt-3 max-w-64 md:hidden">
        <ElementDemo key={shown} show={shown} />
      </div>
      <fieldset className="mt-3">
        <legend className="font-bold">Your element</legend>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {ELEMENTS.map((id) => (
            <label key={id} className={`${OPTION} flex min-h-14 items-center gap-2 px-2 py-1 leading-tight`}>
              <input
                type="radio"
                name="element"
                className="sr-only"
                checked={element === id}
                onChange={() => {
                  onElement(id);
                  onShow(id);
                }}
              />
              <ElementIcon element={id} className="size-9 shrink-0" />
              <span>
                <strong className="block">{ELEMENT_TEXT[id].name}</strong>
                <span className="text-base">{CHARGES[id]} uses</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-2 leading-snug">{ELEMENT_TEXT[element].text}</p>
      <div className="mt-3 flex min-h-12 items-center gap-2 border-2 border-ink px-3 py-1">
        {theirs && (
          <>
            <ElementIcon element={theirs} className="size-8 shrink-0" />
            <p className="leading-tight">
              Your opponent has <strong>{ELEMENT_TEXT[theirs].name}</strong>, {CHARGES[theirs]} uses.
            </p>
          </>
        )}
      </div>
      <h2 className="mt-4 font-bold">The board has a life of its own</h2>
      <p className="text-base leading-snug">Something new happens every four turns, always with two turns&apos; notice.</p>
      <div className="mt-2 grid grid-cols-2 gap-1.5 md:max-xl:grid-cols-1">
        {MAP_EVENTS.map((kind) => (
          <EventButton key={kind} pressed={shown === kind} onClick={() => onShow(kind)}>
            <EventIcon event={kind} className="size-6 shrink-0" />
            {EVENT_TEXT[kind].name}
          </EventButton>
        ))}
      </div>
      <details className="mt-3">
        <summary className="cursor-pointer font-bold">All the rules</summary>
        <ul className="mt-1 list-disc pl-6">
          {POWER_RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </details>
      {progress && <PowersRating progress={progress} />}
      <OpponentChoice level={level} withMarks={false} onLevel={onLevel} />
      <ColorPicker choice={choice} onChoice={onChoice} />
      <StickyAction>
        <ActionButton onClick={onStart} main={!saved}>
          Start game
        </ActionButton>
      </StickyAction>
    </Panel>
  );
}

function EventButton({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`flex min-h-11 items-center gap-1.5 border-2 border-ink px-2 text-left text-base leading-tight hover:bg-board-light ${
        pressed ? "bg-gold font-bold" : "bg-paper"
      }`}
    >
      {children}
    </button>
  );
}

/** O rating deste modo. Antes da primeira partida, ele parte do rating do Play. */
function PowersRating({ progress }: { progress: Progress }) {
  const { rating, games } = progress.elements;
  if (!rating && !progress.rating) {
    return (
      <StartingPoint>This sets your starting rating. You can also skip it and play without one.</StartingPoint>
    );
  }
  if (!rating) {
    return <p className="mt-3 text-base text-ink-soft">Powers has its own rating. Your first game sets it.</p>;
  }
  return (
    <RatingBox title="Your Powers rating" rating={rating}>
      {games.length} rated {games.length === 1 ? "game" : "games"}
    </RatingBox>
  );
}

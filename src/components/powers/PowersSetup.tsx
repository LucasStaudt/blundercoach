"use client";

import { ActionButton } from "@/components/board/MatchPanel";
import { RatingBox, StartingPoint } from "@/components/play/PlayerRating";
import { ColorPicker, OpponentChoice, OPTION, type ColorChoice } from "@/components/play/SetupChoices";
import { Panel } from "@/components/ui/Panel";
import { StickyAction } from "@/components/ui/StickyAction";
import { nextElement, unlocked, type Arsenal } from "@/core/elements/arsenal";
import type { Show } from "@/core/elements/demos";
import { ELEMENTS, type Element } from "@/core/elements/elements";
import { SCENES, type Scene } from "@/core/elements/map";
import type { Level } from "@/core/engine/levels";
import type { Progress } from "@/core/progress/progress";
import { ElementIcon, SCENE_GLYPH } from "./elementArt";
import { ElementDemo } from "./ElementDemo";
import { ELEMENT_TEXT, POWER_RULES, SCENE_TEXT } from "./powerText";
import type { SavedPowers } from "./savedPowers";

interface PowersSetupProps {
  level: Level;
  choice: ColorChoice;
  scene: Scene;
  /** O elemento do adversário. Null até o navegador sortear. */
  theirs: Element | null;
  shown: Show;
  /** Null até o navegador ler o que está salvo. */
  progress: Progress | null;
  saved: SavedPowers | null;
  onLevel: (level: Level) => void;
  onChoice: (choice: ColorChoice) => void;
  onScene: (scene: Scene) => void;
  onElement: (element: Element) => void;
  /** O que o tabuleiro ao lado deve demonstrar. */
  onShow: (show: Show) => void;
  onResume: (saved: SavedPowers) => void;
  onStart: () => void;
}

/** Antes da partida: o elemento, o tabuleiro, o adversário e a cor das peças. */
export function PowersSetup(props: PowersSetupProps) {
  const { level, choice, scene, theirs, shown, progress, saved } = props;
  const { onLevel, onChoice, onScene, onElement, onShow, onResume, onStart } = props;
  return (
    <Panel className="p-5">
      <h1 className="font-display text-3xl">Powers</h1>
      <p className="mt-1 leading-snug">Chess with one power. Charge it with your moves, then use it on any square you want.</p>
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
      {/* No celular não há tabuleiro ao lado, então a demonstração vem aqui. */}
      <div className="mx-auto mt-3 max-w-64 md:hidden">
        <ElementDemo key={shown} show={shown} />
      </div>
      {progress && <ElementChoice arsenal={progress.arsenal} onElement={onElement} onShow={onShow} />}
      {theirs && (
        <p className="mt-2 flex items-center gap-2 text-base">
          Your opponent has
          <ElementIcon element={theirs} className="size-5 shrink-0" />
          <strong className="-ml-1">{ELEMENT_TEXT[theirs].name}</strong>
        </p>
      )}
      <fieldset className="mt-4">
        <legend className="font-bold">Board</legend>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {SCENES.map((id) => (
            <label key={id} className={`${OPTION} flex min-h-11 items-center gap-2 px-2 font-semibold`}>
              <input
                type="radio"
                name="scene"
                className="sr-only"
                checked={scene === id}
                onChange={() => {
                  onScene(id);
                  onShow(id);
                }}
              />
              <ElementIcon element={SCENE_GLYPH[id]} className="size-6 shrink-0" />
              {SCENE_TEXT[id].name}
            </label>
          ))}
        </div>
        <p className="mt-2 text-base leading-snug">{SCENE_TEXT[scene].text}</p>
      </fieldset>
      <details className="mt-2">
        <summary className="py-2 font-semibold">Rules</summary>
        <ul className="list-disc pl-6 text-base leading-snug">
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

interface ElementChoiceProps {
  arsenal: Arsenal;
  onElement: (element: Element) => void;
  onShow: (show: Show) => void;
}

/** Um elemento por partida. Os que faltam ganhar aparecem apagados. */
function ElementChoice({ arsenal, onElement, onShow }: ElementChoiceProps) {
  const has = unlocked(arsenal);
  const next = nextElement(arsenal);
  return (
    <fieldset className="mt-4">
      <legend className="font-bold">Your power</legend>
      <div className="mt-2 grid grid-cols-4 gap-1.5 md:max-xl:grid-cols-2">
        {ELEMENTS.map((id) => {
          const locked = !has.includes(id);
          return (
            <label
              key={id}
              className={`py-2 text-center text-sm leading-tight font-semibold ${
                locked ? "rounded-lg border border-dashed border-ink/25 text-ink-soft" : OPTION
              }`}
            >
              <input
                type="radio"
                name="element"
                className="sr-only"
                checked={arsenal.element === id}
                disabled={locked}
                onChange={() => {
                  onElement(id);
                  onShow(id);
                }}
              />
              <ElementIcon element={id} className={`mx-auto mb-1 size-8 ${locked ? "opacity-40 grayscale" : ""}`} />
              {ELEMENT_TEXT[id].name}
              {locked && <span className="sr-only">, locked</span>}
            </label>
          );
        })}
      </div>
      <p className="mt-2 text-base leading-snug">{ELEMENT_TEXT[arsenal.element].text}</p>
      {next && (
        <p className="mt-1 text-base leading-snug text-ink-soft">
          Win a game without help to earn {ELEMENT_TEXT[next].name}.
        </p>
      )}
    </fieldset>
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

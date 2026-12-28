import type { Color } from "@/core/chess/game";
import { LEVELS, type Level, type LevelId } from "@/core/engine/levels";
import type { Marks as MarkCount } from "@/core/progress/marks";
import { Marks } from "./Marks";

export type ColorChoice = Color | "random";

const COLOR_CHOICES: { value: ColorChoice; name: string }[] = [
  { value: "white", name: "White" },
  { value: "random", name: "Random" },
  { value: "black", name: "Black" },
];

/** A cor das peças que a escolha dá nesta partida. */
export function drawColor(choice: ColorChoice): Color {
  return choice === "random" ? (Math.random() < 0.5 ? "white" : "black") : choice;
}

interface OpponentChoiceProps {
  level: Level;
  /** As marcas já ganhas. Fica de fora nos modos que não têm marcas. */
  marks?: Partial<Record<LevelId, MarkCount>>;
  withMarks?: boolean;
  onLevel: (level: Level) => void;
}

export function OpponentChoice({ level, marks, withMarks = true, onLevel }: OpponentChoiceProps) {
  return (
    <fieldset className="mt-3">
      <legend className="font-bold">Opponent</legend>
      {withMarks && <p className="text-base text-ink-soft">Win with few mistakes to earn 3 pawns.</p>}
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
            {withMarks && <Marks count={marks?.[option.id]} />}
          </label>
        ))}
      </div>
      <p className="mt-2 text-base text-ink-soft">
        Our own estimates, meant to be close to Chess.com ratings. We will adjust them as people play.
      </p>
    </fieldset>
  );
}

export function ColorPicker({ choice, onChoice }: { choice: ColorChoice; onChoice: (choice: ColorChoice) => void }) {
  return (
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
  );
}

export function EngineCredit() {
  return (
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
  );
}

export const OPTION =
  "cursor-pointer border-2 border-ink hover:bg-board-light has-checked:bg-gold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink";

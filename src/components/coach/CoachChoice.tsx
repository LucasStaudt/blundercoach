"use client";

import { COACHES } from "@/core/coach/voices";
import { chooseCoach, useCoach } from "./useCoach";

/** A escolha do treinador. Em `openings`, ele recebe a pessoa falando do treino de aberturas. */
export function CoachChoice({ openings = false }: { openings?: boolean }) {
  const coach = useCoach();
  return (
    <fieldset className="mt-3">
      <legend className="font-bold">Your coach</legend>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {COACHES.map((option) => (
          <label
            key={option.id}
            className="cursor-pointer border-2 border-ink px-3 py-2 leading-tight hover:bg-board-light has-checked:bg-gold has-focus-visible:outline-3 has-focus-visible:outline-offset-2"
          >
            <input
              type="radio"
              name="coach"
              className="sr-only"
              checked={option.id === coach.id}
              onChange={() => chooseCoach(option)}
            />
            <strong className="block">{option.name}</strong>
            <span className="text-base">{option.style}</span>
          </label>
        ))}
      </div>
      <p aria-live="polite" className="mt-3 border-2 border-ink bg-board-light p-3">
        “{openings ? coach.openingsGreeting : coach.greeting}”
      </p>
    </fieldset>
  );
}

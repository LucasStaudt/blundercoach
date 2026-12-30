"use client";

import { COACHES } from "@/core/coach/voices";
import { chooseCoach, useCoach } from "./useCoach";

/** A escolha do treinador. Em `openings`, ele recebe a pessoa falando do treino de aberturas. */
export function CoachChoice({ openings = false }: { openings?: boolean }) {
  const coach = useCoach();
  return (
    <fieldset className="mt-3">
      <legend className="font-bold">How do you want to be coached?</legend>
      <div className="mt-2 grid grid-cols-1 min-[420px]:grid-cols-2 gap-2">
        {COACHES.map((option) => (
          <label
            key={option.id}
            className="option px-3 py-2 leading-tight"
          >
            <input
              type="radio"
              name="coach"
              className="sr-only"
              checked={option.id === coach.id}
              onChange={() => chooseCoach(option)}
            />
            <strong className="block">{option.name.replace(" Coach", "")}</strong>
            <span className="block mt-1 text-sm">{option.style}</span>
          </label>
        ))}
      </div>
      <p aria-live="polite" className="mt-3 rounded-lg bg-white p-3 text-sky-950">
        <span className="block text-sm font-semibold">{openings ? "Before practice" : "When you miss a move"}</span>
        “{openings ? coach.openingsGreeting : coach.wrong}”
      </p>
    </fieldset>
  );
}

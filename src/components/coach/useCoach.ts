"use client";

import { useSyncExternalStore } from "react";
import { COACHES, type Coach } from "@/core/coach/voices";

/** O treinador escolhido vale para tudo e continua o mesmo na próxima visita. */
const KEY = "blundercoach.coach";
const listeners = new Set<() => void>();
let current: Coach | null = null;

function read(): Coach {
  if (current) return current;
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    // Sem armazenamento, começa sempre com o primeiro.
  }
  current = COACHES.find(({ id }) => id === saved) ?? COACHES[0];
  return current;
}

export function chooseCoach(coach: Coach) {
  current = coach;
  try {
    localStorage.setItem(KEY, coach.id);
  } catch {
    // Vale só até fechar a página.
  }
  for (const listener of listeners) listener();
}

export function forgetCoach() {
  current = null;
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Sem armazenamento não há o que apagar.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useCoach(): Coach {
  return useSyncExternalStore(subscribe, read, () => COACHES[0]);
}

"use client";

import { useSyncExternalStore } from "react";
import { packTraining, unpackTraining, type Training } from "@/core/coach/training";

/** A partida com o treinador que ficou pela metade, só neste navegador. */
function trainingStore(KEY: string) {
  const listeners = new Set<() => void>();
  let current: Training | null | undefined;

  function read(): Training | null {
    if (current !== undefined) return current;
    try {
      current = unpackTraining(localStorage.getItem(KEY));
    } catch {
      current = null;
    }
    return current;
  }

  function save(training: Training | null) {
    current = training;
    try {
      if (training) localStorage.setItem(KEY, packTraining(training));
      else localStorage.removeItem(KEY);
    } catch {
      // Sem armazenamento, a partida só não continua depois de recarregar.
    }
    for (const listener of listeners) listener();
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  return { save, useSaved: () => useSyncExternalStore(subscribe, read, () => null) };
}

export const savedTraining = trainingStore("blundercoach.training");
export const savedRival = trainingStore("blundercoach.rival");

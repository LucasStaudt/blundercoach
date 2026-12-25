"use client";

import { useSyncExternalStore } from "react";
import { forgetDuels } from "@/components/board/savedDuel";
import { forgetTown } from "@/components/town/place";
import { forgetFinishedGames } from "./finishedGames";
import { saveMatch } from "./savedMatch";
import { award, EMPTY_PROGRESS, parseProgress, type Progress } from "@/core/progress/progress";

/** O progresso fica no navegador. Com login, useAccount também guarda uma cópia na conta. */
const KEY = "blundercoach.progress";
const listeners = new Set<() => void>();
let current: Progress | null = null;

export function readProgress(): Progress {
  if (current) return current;
  try {
    current = parseProgress(localStorage.getItem(KEY));
  } catch {
    // Alguns navegadores bloqueiam o armazenamento. O jogo continua, sem salvar.
    current = EMPTY_PROGRESS;
  }
  return current;
}

function publish(next: Progress | null) {
  current = next;
  for (const listener of listeners) listener();
}

/** Guarda o que a pessoa acabou de fazer e soma os pontos no nível dela. */
export function updateProgress(change: (progress: Progress) => Progress) {
  replaceProgress((current) => award(current, change(current)));
}

/** Troca o progresso inteiro, sem dar pontos: para juntar aparelhos, restaurar ou apagar. */
export function replaceProgress(change: (progress: Progress) => Progress) {
  const next = change(readProgress());
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Sem espaço ou sem permissão: vale só até fechar a página.
  }
  publish(next);
}

/** Apaga deste navegador o progresso e as partidas guardadas. */
export function eraseProgress() {
  replaceProgress(() => EMPTY_PROGRESS);
  forgetFinishedGames();
  saveMatch(null);
  forgetTown();
  forgetDuels();
}

function handleStorage(event: StorageEvent) {
  // Outra aba salvou uma partida.
  if (event.key === KEY || event.key === null) publish(null);
}

export function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", handleStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", handleStorage);
  };
}

/** Devolve null no servidor, onde ainda não dá para saber o que está salvo. */
export function useProgress(): Progress | null {
  return useSyncExternalStore(subscribe, readProgress, () => null);
}

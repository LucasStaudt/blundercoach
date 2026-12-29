"use client";

import { useSyncExternalStore } from "react";
import { forgetDuels } from "@/components/board/savedDuel";
import { forgetCoach } from "@/components/coach/useCoach";
import { forgetNotebook } from "@/components/coach/notebookStore";
import { savedRival, savedTraining } from "@/components/coach/savedTraining";
import { forgetTown } from "@/components/town/place";
import { forgetFinishedGames } from "./finishedGames";
import { currentPuzzle } from "@/components/tactics/currentPuzzle";
import { forgetFamous } from "@/components/tactics/savedFamous";
import { powersMatch } from "@/components/powers/savedPowers";
import { forgetEffects } from "@/components/powers/effectSettings";
import { playMatch } from "./savedMatch";
import { keepUp, playedOn } from "@/core/badges/record";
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

/** Guarda o que a pessoa acabou de fazer, soma os pontos no nível dela e dá os badges que ela ganhou. */
export function updateProgress(change: (progress: Progress) => Progress) {
  replaceProgress((current) => keepUp(current, award(current, change(current)), Date.now()));
}

/** Conta o dia de quem terminou algo que não muda o resto do progresso, como uma partida com ajuda. */
export function markPlayed() {
  updateProgress((current) => playedOn(current, Date.now()));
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
  // Remove the old record even if quota prevents writing an empty replacement.
  try {
    for (const key of [KEY, "blundercoach.powers", "blundercoach.elements", "blundercoach.armies"]) {
      localStorage.removeItem(key);
    }
  } catch { /* Storage unavailable. */ }
  replaceProgress(() => EMPTY_PROGRESS);
  forgetFinishedGames();
  playMatch.save(null);
  powersMatch.save(null);
  currentPuzzle.save(null);
  forgetFamous();
  forgetTown();
  forgetEffects();
  forgetDuels();
  forgetCoach();
  forgetNotebook();
  savedTraining.save(null);
  savedRival.save(null);
}

/** Tudo o que o site guarda neste navegador além do progresso: partidas, treinador e lugar na cidade. */
export function readTheRest(): Record<string, unknown> {
  const found: Record<string, unknown> = {};
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith("blundercoach.") && !key.startsWith("town-traveler-")) continue;
      if (key === KEY || key === "blundercoach.owner") continue;
      const text = localStorage.getItem(key)!;
      try {
        found[key] = JSON.parse(text);
      } catch {
        found[key] = text;
      }
    }
  } catch {
    // Sem armazenamento, não há mais nada para levar.
  }
  return found;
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

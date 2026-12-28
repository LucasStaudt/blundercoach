"use client";

import { useSyncExternalStore } from "react";
import { EMPTY_NOTEBOOK, parseNotebook, type Notebook } from "@/core/coach/notebook";

/** O caderno do treinador fica só neste navegador, porque tem posições e lances das partidas. */
const KEY = "blundercoach.notebook";
const listeners = new Set<() => void>();
let current: Notebook | null = null;

export function readNotebook(): Notebook {
  if (current) return current;
  try {
    current = parseNotebook(localStorage.getItem(KEY));
  } catch {
    current = EMPTY_NOTEBOOK;
  }
  return current;
}

function publish(next: Notebook | null) {
  current = next;
  for (const listener of listeners) listener();
}

export function updateNotebook(change: (notebook: Notebook) => Notebook) {
  const before = readNotebook();
  const next = change(before);
  if (next === before) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Sem espaço ou sem permissão: vale só até fechar a página.
  }
  publish(next);
}

export function forgetNotebook() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Sem armazenamento não há o que apagar.
  }
  publish(EMPTY_NOTEBOOK);
}

function handleStorage(event: StorageEvent) {
  // Outra aba escreveu no caderno.
  if (event.key === KEY || event.key === null) publish(null);
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", handleStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", handleStorage);
  };
}

/** Devolve null no servidor, onde ainda não dá para saber o que está salvo. */
export function useNotebook(): Notebook | null {
  return useSyncExternalStore(subscribe, readNotebook, () => null);
}

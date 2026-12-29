import { useSyncExternalStore } from "react";

/** Como a pessoa quer ver e ouvir este modo. Fica só neste navegador. */
export interface EffectSettings {
  /** Tudo, ou só o que ajuda a entender o lance: sem tremer a tela e com poucas partículas. */
  show: "full" | "calm";
  sound: boolean;
}

const KEY = "blundercoach.effects";
const DEFAULT: EffectSettings = { show: "full", sound: true };
const listeners = new Set<() => void>();
let current: EffectSettings | null = null;

export function readEffects(): EffectSettings {
  if (current) return current;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<EffectSettings> | null;
    current = { show: saved?.show === "calm" ? "calm" : "full", sound: saved?.sound !== false };
  } catch {
    current = DEFAULT;
  }
  return current;
}

export function chooseEffects(change: Partial<EffectSettings>) {
  current = { ...readEffects(), ...change };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Sem armazenamento, a escolha vale até fechar a página.
  }
  for (const listener of listeners) listener();
}

export function forgetEffects() {
  current = DEFAULT;
  try { localStorage.removeItem(KEY); } catch { /* Storage unavailable. */ }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useEffects = () => useSyncExternalStore(subscribe, readEffects, () => DEFAULT);

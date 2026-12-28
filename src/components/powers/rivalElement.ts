import { useSyncExternalStore } from "react";
import { readProgress, subscribe as subscribeProgress } from "@/components/play/useProgress";
import { nextElement, unlocked } from "@/core/elements/arsenal";
import type { Element } from "@/core/elements/elements";

// O elemento do próximo adversário aparece antes de a pessoa escolher o dela, e só muda depois de uma
// partida jogada. Assim ninguém desiste no começo para sortear outro.
const listeners = new Set<() => void>();
let drawn: { won: number; element: Element } | null = null;

/** O adversário usa um elemento que a pessoa já tem ou o próximo que ela pode ganhar. */
export function readRivalElement(): Element {
  const { arsenal } = readProgress();
  if (drawn?.won !== arsenal.won) {
    const from = [...unlocked(arsenal), nextElement(arsenal) ?? []].flat();
    drawn = { won: arsenal.won, element: from[Math.floor(Math.random() * from.length)] };
  }
  return drawn.element;
}

export function renewRivalElement() {
  drawn = null;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const stop = subscribeProgress(listener);
  return () => {
    listeners.delete(listener);
    stop();
  };
}

/** Null até a página abrir no navegador: o sorteio não pode sair pronto do servidor. */
export function useRivalElement() {
  return useSyncExternalStore(subscribe, readRivalElement, () => null);
}

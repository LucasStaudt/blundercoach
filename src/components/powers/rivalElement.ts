import { useSyncExternalStore } from "react";
import { ELEMENTS, type Element } from "@/core/elements/elements";

// O elemento do próximo adversário aparece antes de a pessoa escolher o dela, e só muda depois de uma
// partida jogada. Assim ninguém desiste no começo para sortear outro.
const listeners = new Set<() => void>();
let drawn: Element | null = null;

export function readRivalElement(): Element {
  return (drawn ??= ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)]);
}

export function renewRivalElement() {
  drawn = null;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Null até a página abrir no navegador: o sorteio não pode sair pronto do servidor. */
export function useRivalElement() {
  return useSyncExternalStore(subscribe, readRivalElement, () => null);
}

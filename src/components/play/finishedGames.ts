"use client";

import { useSyncExternalStore } from "react";
import { gameFrom, type Color, type Game, type Outcome } from "@/core/chess/game";
import { PLAY_BOTS } from "@/core/engine/playBots";
import { type LevelId } from "@/core/engine/levels";

/** As últimas partidas terminadas no Play, para o treinador poder olhar. */
export interface FinishedGame {
  at: number;
  level: LevelId;
  player: Color;
  outcome: Outcome;
  /** Teve dica ou lance de volta. */
  helped?: boolean;
  game: Game;
}

const KEY = "blundercoach.finished";
const MAX_GAMES = 10;
const NONE: readonly FinishedGame[] = [];
const listeners = new Set<() => void>();
let current: readonly FinishedGame[] | null = null;

export function readFinishedGames(): readonly FinishedGame[] {
  if (current) return current;
  try {
    const saved: FinishedGame[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    current = saved.flatMap((entry) => {
      const game = gameFrom(entry.game.moves);
      const known = PLAY_BOTS.some(({ id }) => id === entry.level);
      return game && known ? [{ ...entry, game }] : [];
    });
  } catch {
    current = NONE;
  }
  return current;
}

function publish(next: readonly FinishedGame[]) {
  current = next;
  for (const listener of listeners) listener();
}

export function keepFinishedGame(game: FinishedGame) {
  const next = [game, ...readFinishedGames()].slice(0, MAX_GAMES);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Sem armazenamento, vale só até fechar a página.
  }
  publish(next);
}

let wanted = false;

/** Pede ao treinador que abra a última partida, em vez da lista. */
export function askForReview() {
  wanted = true;
}

/** A partida que a pessoa pediu para rever, uma vez só. */
export function takeReview(): FinishedGame | null {
  const game = wanted ? readFinishedGames()[0] : undefined;
  wanted = false;
  return game ?? null;
}

export function forgetFinishedGames() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nada foi salvo, então não há o que apagar.
  }
  publish(NONE);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useFinishedGames() {
  return useSyncExternalStore(subscribe, readFinishedGames, () => NONE);
}

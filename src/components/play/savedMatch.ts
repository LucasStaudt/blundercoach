"use client";

import { useSyncExternalStore } from "react";
import type { Clock } from "@/core/chess/clock";
import { gameFrom, type Color, type Game, type MoveInput } from "@/core/chess/game";
import { PLAY_BOTS } from "@/core/engine/playBots";
import { type Level, type LevelId } from "@/core/engine/levels";

/** Uma partida em andamento, para continuar depois de fechar ou recarregar a página. */
export interface SavedMatch {
  level: Level;
  player: Color;
  game: Game;
  helped: boolean;
  clock: Clock | null;
}

/** O que toda partida guardada tem, em qualquer modo. */
interface Kept {
  level: Level;
  game: { moves: readonly unknown[] };
  helped: boolean;
}

/** Cada modo guarda a sua partida em um lugar e do seu jeito. `parse` devolve null se ela não servir mais. */
export function createStore<T extends Kept>(key: string, write: (match: T) => object, parse: (text: string | null) => T | null) {
  const listeners = new Set<() => void>();
  let current: T | null | undefined;

  function read(): T | null {
    if (current !== undefined) return current;
    try {
      current = parse(localStorage.getItem(key));
    } catch {
      current = null;
    }
    return current;
  }

  function save(match: T | null) {
    current = match;
    try {
      if (match) localStorage.setItem(key, JSON.stringify(write(match)));
      else localStorage.removeItem(key);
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

  /** Larga a partida pela metade. Devolve o adversário quando isso conta como desistir dela. */
  function abandon(): Level | null {
    const left = read();
    save(null);
    return left && !left.helped && left.game.moves.length > 1 ? left.level : null;
  }

  return { save, abandon, useSaved: () => useSyncExternalStore(subscribe, read, () => null) };
}

export const playMatch = createStore<SavedMatch>(
  "blundercoach.match",
  ({ level, player, game: { moves }, helped, clock }) => ({ level: level.id, player, moves, helped, clock }),
  parseMatch,
);

/** Joga de novo cada lance salvo, para nunca abrir uma posição impossível. */
function parseMatch(text: string | null): SavedMatch | null {
  const saved = JSON.parse(text ?? "null") as {
    level: LevelId;
    player: Color;
    moves: MoveInput[];
    helped: boolean;
    clock: Clock | null;
  } | null;
  const level = PLAY_BOTS.find(({ id }) => id === saved?.level);
  if (!saved || !level || !["white", "black"].includes(saved.player)) return null;
  const game = gameFrom(saved.moves);
  if (!game) return null;
  const times = saved.clock && [saved.clock.left.white, saved.clock.left.black, saved.clock.control.increment];
  if (times && !times.every(Number.isFinite)) return null;
  return { level, player: saved.player, game, helped: Boolean(saved.helped), clock: saved.clock };
}

"use client";

import { useSyncExternalStore } from "react";
import type { Clock } from "@/core/chess/clock";
import { gameFrom, type Color, type Game, type MoveInput } from "@/core/chess/game";
import { LEVELS, type Level, type LevelId } from "@/core/engine/levels";

/** Uma partida em andamento, para continuar depois de fechar ou recarregar a página. */
export interface SavedMatch {
  level: Level;
  player: Color;
  game: Game;
  helped: boolean;
  clock: Clock | null;
}

const KEY = "blundercoach.match";
const listeners = new Set<() => void>();
let current: SavedMatch | null | undefined;

export function readMatch(): SavedMatch | null {
  if (current !== undefined) return current;
  try {
    current = parseMatch(localStorage.getItem(KEY));
  } catch {
    current = null;
  }
  return current;
}

export function saveMatch(match: SavedMatch | null) {
  current = match;
  try {
    if (match) {
      const { level, player, game, helped, clock } = match;
      localStorage.setItem(KEY, JSON.stringify({ level: level.id, player, moves: game.moves, helped, clock }));
    } else {
      localStorage.removeItem(KEY);
    }
  } catch {
    // Sem armazenamento, a partida só não continua depois de recarregar.
  }
  for (const listener of listeners) listener();
}

/** Joga de novo cada lance salvo, para nunca abrir uma posição impossível. */
function parseMatch(text: string | null): SavedMatch | null {
  const saved = JSON.parse(text ?? "null") as {
    level: LevelId;
    player: Color;
    moves: MoveInput[];
    helped: boolean;
    clock: Clock | null;
  } | null;
  const level = LEVELS.find(({ id }) => id === saved?.level);
  if (!saved || !level || !["white", "black"].includes(saved.player)) return null;
  const game = gameFrom(saved.moves);
  if (!game) return null;
  const times = saved.clock && [saved.clock.left.white, saved.clock.left.black, saved.clock.control.increment];
  if (times && !times.every(Number.isFinite)) return null;
  return { level, player: saved.player, game, helped: Boolean(saved.helped), clock: saved.clock };
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSavedMatch() {
  return useSyncExternalStore(subscribe, readMatch, () => null);
}

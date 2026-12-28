"use client";

import { useMemo } from "react";
import { readFinishedGames, useFinishedGames, type FinishedGame } from "@/components/play/finishedGames";
import { gameId } from "@/core/coach/habits";
import { keepOwnGames, ownGame, type Notebook, type OwnGame } from "@/core/coach/notebook";
import { readNotebook, useNotebook } from "./notebookStore";

/** As aberturas das partidas da pessoa: as do caderno e as do Play de antes de ele existir. Com ajuda não conta. */
function join(notebook: Notebook, finished: readonly FinishedGame[]): readonly OwnGame[] {
  const alone = finished
    .filter(({ helped }) => helped === false)
    .map(({ game, player, outcome, at }) => ownGame(gameId(game, player), game, player, outcome, at));
  return keepOwnGames(notebook, alone).games;
}

export const readOwnGames = () => join(readNotebook(), readFinishedGames());

export function useOwnGames(): readonly OwnGame[] {
  const notebook = useNotebook();
  const finished = useFinishedGames();
  return useMemo(() => (notebook ? join(notebook, finished) : []), [notebook, finished]);
}

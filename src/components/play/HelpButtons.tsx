"use client";

import { useState } from "react";
import { AskBox } from "@/components/board/AskBox";
import { ActionButton } from "@/components/board/MatchPanel";
import type { Match } from "@/components/board/useMatch";
import type { MoveInput } from "@/core/chess/game";

type HelpMatch = Pick<Match, "helped" | "hint" | "canTakeBack" | "myTurn" | "askHint" | "takeBack" | "resign" | "game">;

/** Dica, voltar lance e desistir. Na primeira vez avisa que a partida deixa de valer rating. */
export function HelpButtons({
  match,
  rated,
  pawns = true,
  explain = ({ from, to }) => `Try ${from} to ${to}.`,
}: {
  match: HelpMatch;
  rated: boolean;
  pawns?: boolean;
  /** Como a dica diz o lance. */
  explain?: (move: MoveInput) => string;
}) {
  const [asking, setAsking] = useState<"hint" | "takeback" | "resign" | null>(null);
  const { helped, hint, canTakeBack, myTurn } = match;
  const actions = { hint: match.askHint, takeback: match.takeBack };

  function ask(action: "hint" | "takeback") {
    if (rated && !helped) setAsking(action);
    else actions[action]();
  }

  if (asking === "resign") {
    return (
      <AskBox yes="Resign" onYes={match.resign} onNo={() => setAsking(null)}>
        {rated && !helped ? "Resign this game? It counts as a loss." : "Resign this game?"}
      </AskBox>
    );
  }
  if (asking) {
    return (
      <AskBox
        yes={asking === "hint" ? "Get a hint" : "Take it back"}
        onYes={() => {
          setAsking(null);
          actions[asking]();
        }}
        onNo={() => setAsking(null)}
      >
        If you use help, this game won&apos;t change your rating{pawns && ", and a win earns one pawn"}.
      </AskBox>
    );
  }
  return (
    <>
      <div className="grid grid-cols-3 gap-2 text-base whitespace-nowrap">
        <ActionButton onClick={() => ask("hint")} disabled={!myTurn || hint?.status === "thinking"}>
          {hint?.status === "piece" ? "Show it" : "Hint"}
        </ActionButton>
        <ActionButton onClick={() => ask("takeback")} disabled={!canTakeBack}>
          Take back
        </ActionButton>
        <ActionButton onClick={() => (match.game.moves.length > 1 ? setAsking("resign") : match.resign())}>
          Resign
        </ActionButton>
      </div>
      <p aria-live="polite" className="mt-2 text-base empty:hidden">
        {hint?.status === "thinking" && "Looking for a good move…"}
        {hint?.status === "piece" && `Try the piece on ${hint.move.from}.`}
        {hint?.status === "move" && explain(hint.move)}
        {!hint && helped && "You used help, so this game is not rated."}
      </p>
    </>
  );
}

import type { Color, GameResult, Outcome } from "@/core/chess/game";
import { TurnStatus } from "./MatchPanel";
import type { MatchPhase } from "./useMatch";

export const HEADLINES: Record<Outcome, string> = { win: "You won!", loss: "You lost", draw: "Draw" };

const DRAWS: Record<Exclude<GameResult["kind"], "playing" | "checkmate">, string> = {
  stalemate: "Stalemate: no legal moves.",
  repetition: "The same position came up three times.",
  "fifty-moves": "50 moves without a capture or a pawn move.",
  "insufficient-material": "Not enough pieces to checkmate.",
};

interface MatchStatusProps {
  result: GameResult;
  phase: MatchPhase;
  outcome: Outcome | null;
  player: Color;
  myTurn: boolean;
}

/** Como a partida está ou como terminou, em uma frase. */
export function MatchStatus({ result, phase, outcome, player, myTurn }: MatchStatusProps) {
  if (phase === "flagged") {
    return (
      <p className="rounded-lg bg-stone-100 p-3 font-bold">
        {outcome === "draw" ? "You ran out of time, but your opponent only has a king." : "You ran out of time."}
      </p>
    );
  }
  if (phase === "resigned") return <p className="rounded-lg bg-stone-100 p-3 font-bold">You resigned this one.</p>;
  if (result.kind === "playing") return <TurnStatus myTurn={myTurn} />;
  if (result.kind === "checkmate") {
    return result.winner === player ? (
      <p className="rounded-lg bg-mist p-3 font-bold text-lagoon">You gave checkmate.</p>
    ) : (
      <p className="rounded-lg bg-stone-100 p-3 font-bold">You were checkmated.</p>
    );
  }
  return <p className="rounded-lg bg-stone-100 p-3 font-bold">{DRAWS[result.kind]}</p>;
}

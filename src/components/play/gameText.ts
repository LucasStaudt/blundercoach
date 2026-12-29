import { PLAY_BOTS } from "@/core/engine/playBots";
import { LEVELS } from "@/core/engine/levels";
import type { RatedGame } from "@/core/progress/progress";

const VERBS = { win: "won against", loss: "lost to", draw: "drew with" };

export function describeGame({ outcome, level }: Pick<RatedGame, "outcome" | "level">, powers = false) {
  return `${VERBS[outcome]} ${(powers ? LEVELS : PLAY_BOTS).find(({ id }) => id === level)?.name ?? level}`;
}

/** Quanto um rating mudou, como "+12" ou "−8". */
export function signed(change: number) {
  if (change === 0) return "no change";
  return change > 0 ? `+${change}` : `−${-change}`;
}

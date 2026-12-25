import { LEVELS } from "@/core/engine/levels";
import type { RatedGame } from "@/core/progress/progress";

const VERBS = { win: "won against", loss: "lost to", draw: "drew with" };

export function describeGame({ outcome, level }: Pick<RatedGame, "outcome" | "level">) {
  return `${VERBS[outcome]} ${LEVELS.find(({ id }) => id === level)?.name ?? level}`;
}

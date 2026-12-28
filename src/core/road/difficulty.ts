import { DUELS, type DuelId } from "../chess/duel";
import type { Game } from "../chess/game";
import { nearestLevel } from "../engine/levels";
import { chapterOfDuel, type Difficulty } from "./road";

/** Os ratings dos personagens contam a história. O nível do motor é separado. */
export function roadOpponent(id: DuelId, mode: Difficulty, losses: number) {
  const duel = DUELS[id];
  const chapter = chapterOfDuel(id);
  const original = duel.opponent;
  const template = nearestLevel(mode === "easy" ? (chapter <= 3 ? 400 : 700) : 900 + chapter * 170).sight;
  const opponent = mode === "medium" ? original : {
    reach: template.reach,
    grip: template.grip,
    instinct: {...template.instinct, ...original.instinct},
  };
  const mercy = Math.min(Math.max(0, losses) * 0.1, 0.4);
  function distraction(game: Game) {
    const base = duel.distraction?.(game) ?? 0;
    if (mode === "hard") return base * 0.25;
    return Math.min(0.9, base + mercy + (mode === "easy" ? 0.18 : 0));
  }
  return { opponent, distraction };
}

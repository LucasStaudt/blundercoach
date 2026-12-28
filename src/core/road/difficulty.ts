import { DUELS, type DuelId } from "../chess/duel";
import type { Game } from "../chess/game";
import { nearestLevel } from "../engine/levels";
import { chapterOfDuel, type Difficulty } from "./road";

// Keep shallow choices in the opening chapters. By the final chapter
// most decisions come from the deepest two candidate searches.
export const masterSight = { reach:[0,0,0,0,0,0,.04,.12,.24,.60], grip:10, instinct:{} };

/** Os ratings dos personagens contam a história. O nível do motor é separado. */
export function roadOpponent(id: DuelId, mode: Difficulty, losses: number) {
  const duel = DUELS[id];
  const chapter = chapterOfDuel(id);
  const original = duel.opponent;
  const template = nearestLevel(mode === "easy" ? (chapter <= 3 ? 400 : 700) : 1150 + chapter * 185).sight;
  const opponent = mode === "medium" ? original : {
    reach: mode==="easy" ? template.reach : chapter<=2 ? [.06,.14,.16,.18,.15,.15,.16] :
      chapter<=4 ? [.015,.045,.08,.12,.15,.20,.39] : [0,.01,.02,.04,.07,.12,.27,.47],
    grip: mode==="easy" ? template.grip : 3.4+chapter*.63,
    instinct: {...template.instinct, ...original.instinct},
  };
  const mercy = Math.min(Math.max(0, losses) * 0.1, 0.4);
  function distraction(game: Game) {
    const base = duel.distraction?.(game) ?? 0;
    if (mode === "hard") return base * 0.1;
    return Math.min(0.9, base + mercy + (mode === "easy" ? 0.18 : 0));
  }
  return { opponent, distraction };
}

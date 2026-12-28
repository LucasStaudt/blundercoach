import { LEVELS, nearestLevel, type Level } from "../engine/levels";
import { isCount, isRating } from "../progress/limits";
import { DIFFICULTIES, type Difficulty } from "../road/road";
import type { RivalResult } from "./notebook";

export interface Matchup {
  player: number;
  victor: number;
  mode: Difficulty;
  chapter: number;
}

export function parseMatchup(raw: unknown): Matchup | undefined {
  const {player,victor,mode,chapter} = (raw ?? {}) as Partial<Matchup>;
  if (!isRating(player) || !isRating(victor) || victor < 400 || victor > 1900 ||
      !mode || !DIFFICULTIES.includes(mode) || !isCount(chapter,100)) return;
  return {player,victor,mode,chapter};
}

export function nextMatchup(rating: number, results: readonly RivalResult[], mode: Difficulty, chapter: number): Matchup {
  const player = Math.round(rating);
  // Fica mais forte quando a pessoa vence. Derrotas seguidas aliviam o próximo encontro.
  const recent = results.filter(r => (r.matchup?.mode ?? "medium") === mode).slice(-6);
  const adjustment = recent.reduce((sum,r) => sum + (r.outcome === "win" ? 40 : r.outcome === "loss" ? -30 : 0),0);
  const offset = {easy:-180, medium:0, hard:150}[mode];
  const target = player + offset + adjustment + Math.max(0, chapter - 1) * 15;
  return {player, victor: Math.min(mode === "easy" ? 850 : 1900, Math.max(400, target)), mode, chapter};
}

const ladder = LEVELS.filter(l => l.id !== "trapster");

/** Interpola o cálculo e o peso da avaliação entre os dois bots vizinhos. */
export function victorLevel(rating: number): Level {
  const high = ladder.findIndex(l => l.rating >= rating);
  if (high <= 0) return nearestLevel(rating);
  const a = ladder[high-1], b = ladder[high];
  const fraction = (rating-a.rating)/(b.rating-a.rating);
  const blend = (x:number,y:number) => x + fraction*(y-x);
  const level = nearestLevel(rating);
  const reach = Array.from({length:Math.max(a.sight.reach.length,b.sight.reach.length)},(_,i) =>
    blend(a.sight.reach[i] ?? 0,b.sight.reach[i] ?? 0));
  return {...level,rating,sight:{reach,grip:blend(a.sight.grip,b.sight.grip),instinct:level.sight.instinct}};
}

export function forecast(rating: number) {
  return LEVELS.map(bot => ({bot, verdict: rating-bot.rating >= 75 ? "Favorite" :
    bot.rating-rating >= 75 ? "Underdog" : "Close match"}));
}

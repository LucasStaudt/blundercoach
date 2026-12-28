import { LEVELS } from "../engine/levels";
import { citySeed } from "./district";
import type { Cell } from "./map";
import type { PersonId } from "./people";

export const STOPS = {
  market: { name: "Puzzle market", action: "Solve tactics", cell: [32,10], id: "bea" },
  school: { name: "Chess gardens", action: "Play a local bot", cell: [12,26], id: "hugo" },
  station: { name: "Grand station", action: "Choose a country", cell: [33,24], id: "carl" },
} as const satisfies Record<string,{name:string; action:string; cell:Cell; id:PersonId}>;
export type Stop = keyof typeof STOPS;
export const stopKeys = Object.keys(STOPS) as Stop[];

// Fictional opponents use the same calibrated levels as Play. Never infer
// their strength from a federation's list of real players.
export function localClub(country: string) {
  const seed = citySeed(country, "home");
  return [LEVELS[seed%2], LEVELS[2+Math.floor(seed/7)%2], LEVELS[4+Math.floor(seed/31)%3]];
}

export function visitChapter(country: string) {
  if ("IS FI NO SE DK CA EE LV LT RU CH AT".split(" ").includes(country)) return 3;
  if ("BR PT ES IT GR AU NZ JP PH ID JM CU MX ZA".split(" ").includes(country)) return 2;
  return 1;
}

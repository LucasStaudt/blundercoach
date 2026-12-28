import { cleared, DIFFICULTIES, type Difficulty, type Road } from "../road/road";
import { isTime } from "../progress/limits";

export const BOARDS = {
  classic: {name:"Club",light:"var(--color-board-light)",dark:"var(--color-board-dark)",effect:"None"},
  easy: {name:"Lagoon",light:"#e3fbff",dark:"#4498ac",effect:"Ripple"},
  medium: {name:"Sunset",light:"#fff0d0",dark:"#ce795e",effect:"Sunburst"},
  hard: {name:"Aurora",light:"#f5ecff",dark:"#9983c9",effect:"Orbit"},
};
export type BoardId = "classic" | Difficulty;
export interface BoardChoice { id: BoardId; effects: boolean; at: number }
export const DEFAULT_BOARD: BoardChoice = {id:"classic",effects:false,at:0};

export function parseBoard(raw:unknown):BoardChoice {
  const {id,effects,at} = (raw ?? {}) as Partial<BoardChoice>;
  if (!id || (id!=="classic" && !DIFFICULTIES.includes(id)) || !isTime(at)) return DEFAULT_BOARD;
  return {id,effects:id!=="classic" && effects===true,at};
}
export function equippedBoard(road:Road, choice:BoardChoice) {
  return choice.id==="classic" || cleared(road,choice.id) ? choice : DEFAULT_BOARD;
}

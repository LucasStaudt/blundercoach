import type { Theme } from "@/core/tactics/puzzle";

/** O nome de cada golpe em inglês e o que ele é, para quem nunca ouviu falar. */
export const THEME_TEXT: Record<Theme, { name: string; text: string }> = {
  mate: { name: "Checkmate", text: "The king had nowhere to go." },
  backRankMate: { name: "Back-rank mate", text: "The king was shut in behind his own pawns." },
  smotheredMate: { name: "Smothered mate", text: "The king was boxed in by his own pieces, and a knight finished it." },
  fork: { name: "Fork", text: "One piece attacks two things at once, and only one can be saved." },
  pin: { name: "Pin", text: "A piece can't move, because something more valuable stands behind it." },
  skewer: { name: "Skewer", text: "The valuable piece has to step aside, and the one behind it falls." },
  discoveredAttack: { name: "Discovered attack", text: "One piece moves away and opens the line for another." },
  doubleCheck: { name: "Double check", text: "Two pieces check at once, so the king has to move." },
  deflection: { name: "Deflection", text: "A defender is pulled away from its job." },
  attraction: { name: "Attraction", text: "A piece is lured to a square where it's in trouble." },
  trappedPiece: { name: "Trapped piece", text: "A piece is attacked and has no safe square left." },
  hangingPiece: { name: "Hanging piece", text: "Something was left without enough protection." },
  sacrifice: { name: "Sacrifice", text: "You give something up now, and get more back." },
  promotion: { name: "Promotion", text: "A pawn is about to become a queen, and it can't be stopped in time." },
  intermezzo: { name: "In-between move", text: "Before the move everyone expects, there's a stronger one." },
  capturingDefender: { name: "Removing the defender", text: "Take the piece that guards the target, then take the target." },
  interference: { name: "Interference", text: "A piece lands between two defenders and cuts them off." },
  clearance: { name: "Clearing the way", text: "A piece gets out of the way so another can use its line or square." },
  xRayAttack: { name: "X-ray", text: "A piece works right through another one on the same line." },
  quietMove: { name: "Quiet move", text: "No check and no capture, and still there's no good answer." },
  attack: { name: "Winning attack", text: "Forcing moves, one after another, until something falls." },
};

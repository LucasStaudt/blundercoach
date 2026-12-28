import type { DuelId } from "../chess/duel";

// A returning challenger already knows the rules. The second line gives a
// concrete idea to try, without looking at the current board or changing play.
const returns: Record<DuelId, readonly [string,string]> = {
  kid: ["I kept Lightning on the starting line. Ready for another race?", "Count how many steps my fastest pawn needs. Can your king get there first?"],
  bishop: ["You came straight back. I've never managed that.", "My bishop can't switch square colors. Find the color I can't reach."],
  master: ["I kept your seat. Pete won't mind.", "Before I move a knight, find the two things it could attack at once."],
  simul: ["You're back! I saved board forty. Sorry about the crumbs.", "You only need fifteen moves. Before each one, check which squares your king can escape to."],
  speed: ["Welcome back! Sorry, I started the clock on the handshake.", "Rooks love an empty file. Check where mine can get in."],
  theory: ["I added a chapter about you. It's still in pencil.", "Try bringing out a new piece before moving the same one twice."],
  champion: ["I kept the kettle on. Your move, dear.", "Do a loose stitch check. Which of your pieces has nobody guarding it?"],
  presto: ["A second show? Keep your eyes on the board this time.", "Count how many times I attack f2 and how many times you guard it."],
  penny: ["Another round? I'll waive the seating fee.", "Before you grab a pawn, check what you leave behind."],
  vance: ["The photographer wants another take. So do I.", "When I bring my queen out early, can you develop a piece and attack her?"],
  decimal: ["I reran the forecast. It still says you might surprise me.", "You're a pawn up. Look for a safe trade of pieces."],
  fortuna: ["I changed socks. Just one. Let's see what happens.", "I left a bishop at home. Which squares did it protect?"],
  sylvie: ["I was hoping you'd come back. Nobody else stays after the cameras leave.", "Say my threat out loud before you choose your move. I do it too. Quietly."],
  philidor: ["There's ink left in the bottle. Shall we?", "Two pawns walking together can guard each other. Keep them close."],
  anderssen: ["You came back for the fireworks. Excellent.", "Before accepting a sacrifice, look for every check I'll have afterward."],
  morphy: ["The tea is still warm. Another game?", "Count the pieces still at home. Send one to work."],
  scout: ["All five Kevins voted for another game. I abstained.", "Before you move, look for a knight jump that checks your king and attacks a piece."],
  inspector: ["I found your form. You ticked the box for another game.", "Which pawn can open a file for a rook?"],
  overlord: ["The chair is still here. I checked twice.", "Three queens, one king. See what happens when you make me defend it."],
};

export function returnLine(id: DuelId, moment: "town" | "duel") {
  return returns[id][moment === "town" ? 0 : 1];
}

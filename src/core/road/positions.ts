import type { DuelId } from "../chess/duel";

interface Position {
  fen: string;
  name: string;
  hint: string;
  optional?: boolean;
}

/** Snapshots of legal continuations of the campaign boards. The omitted
 * moves never count towards the player's review, rating or move limit. */
export const POSITIONS: Partial<Record<DuelId,Position>> = {
  theory: {
    fen: "4k3/pppq1ppp/2npbn2/2b1p1B1/2B1P3/2NP1N2/PPP2PPP/2KR3R w - - 6 8",
    name: "Two rooks against a queen",
    hint: "I have the queen. You have both rooks. Which file would you open while my king is still in the middle?",
  },
  champion: {
    fen: "r1bqrnk1/5ppp/2pb1n2/1p1p2B1/1P1P4/2NBP3/2Q1NPPP/1R3RK1 w - - 0 15",
    name: "Queen’s Gambit · Locked queenside",
    hint: "I stitched the queenside shut, dear. Have a look at my c6 pawn. Did I leave a loose thread?",
  },
  presto: {
    fen: "r1bq1rk1/pp1n1ppp/1bpp4/4p3/2BPP3/2P1NN2/PP3PPP/R2Q1RK1 w - - 5 13",
    name: "The second trick",
    hint: "You caught my trick on f2. Now my bishop is eyeing your knight on e3. What happens if you push the d-pawn?",
    optional: true,
  },
  vance: {
    fen: "2rqr1k1/pp1bppb1/3p1np1/4n2p/3NP2P/1BN1BP2/PPPQ2P1/1K1R3R w - - 2 14",
    name: "Sicilian Dragon · Opposite castles",
    hint: "My rook is looking down the c-file at your king. Your pawns are outside my door. Who gets there first?",
  },
  philidor: {
    fen: "8/6pp/1pp2p2/p2k4/3P4/1P1NK3/P4PPP/8 w - - 0 12",
    name: "Knight ending · The passed pawn",
    hint: "Your d-pawn has no enemy pawn in its way. My king is another matter. Can your knight make it move?",
  },
  morphy: {
    fen: "r1b1rbk1/p1q2ppp/2pp1n2/1p6/3NPB2/2N5/PPPQBPPP/3RR1K1 w - - 0 12",
    name: "The sleeping bishop",
    hint: "Both your rooks are in play and my bishop is still on c8. Can you open the center before I catch up?",
  },
};

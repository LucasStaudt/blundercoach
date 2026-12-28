import type { Duel, DuelId } from "../chess/duel";

type Final = Pick<Duel,"start"|"player"|"goal"> & {
  letters: "NM"|"FM"|"IM"|"GM";
  name: string;
  /** O que o rival diz antes da última posição. */
  say: string;
  rule: string;
  hint: string;
};

// The qualifier and its final count as a single win in the tournament and in old saves.
export const FINALS: Partial<Record<DuelId,Final>> = {
  penny: {
    letters:"NM", name:"The opposition", player:"white", goal:"promote",
    start:"4k3/8/4K3/4P3/8/8/8/8 w - - 0 1",
    say:"One pawn left on the whole board, and it's yours. Walk it to the far end, and the letters are free. I can't believe I said that.",
    rule:"Play White. Escort your last pawn to promotion.",
    hint:"Step aside with your king first. Save the pawn move for when you need to pass the turn.",
  },
  vance: {
    letters:"FM", name:"The shrinking box", player:"white", goal:"mate",
    start:"8/8/5k2/8/3K4/8/8/R7 w - - 0 1",
    say:"\"Vance Down to Last King.\" The photographer is ready. Take your time and box me in slowly. This is my good side.",
    rule:"Checkmate with a king and rook. A stalemate means another attempt.",
    hint:"Use your rook to fence in my king, then bring your own king closer.",
  },
  decimal: {
    letters:"IM", name:"The breakthrough", player:"black", goal:"promote",
    start:"7k/8/8/8/ppp5/8/PPP5/7K b - - 0 1",
    say:"You have Black now. Three pawns each, and my computer says you win. I asked it how. It said \"bravely.\"",
    rule:"Play Black. Promote before White in this pawn race.",
    hint:"Offer the middle pawn. The second sacrifice should draw the last defender away.",
  },
  fortuna: {
    letters:"GM", name:"The last sacrifice", player:"white", goal:"mate",
    start:"5r1k/6pp/7N/3Q4/8/8/8/6K1 w - - 0 1",
    say:"One last position, and you're a Grandmaster. My king is stuck on a dark square in the corner. I told you they were bad luck.",
    rule:"Play White. Checkmate the king behind its own defenders.",
    hint:"My rook can take your queen. Where would that leave my king?",
  },
};

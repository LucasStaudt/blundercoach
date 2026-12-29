import type { Duel, DuelId } from "../chess/duel";
import type { PersonId } from "./people";

type Final = Pick<Duel,"start"|"player"|"goal"> & {
  letters: "NM"|"FM"|"IM"|"GM";
  name: string;
  /** O que o rival diz antes da última posição. */
  say: string;
  rule: string;
  hint: string;
};

type Heat = Omit<Final,"letters"|"say"> & { rival: PersonId };
type Cup = { name: string; rounds: [Heat, Heat] };
export const CUPS: Partial<Record<DuelId,Cup>> = {
  vance: { name:"NM Federation Cup", rounds:[
    { rival:"tom", name:"Opposite wings", player:"black", goal:"promote",
      start:"8/4k3/8/1p6/8/8/6P1/7K b - - 0 1",
      rule:"Play Black and promote first.", hint:"Count the steps to b1 before moving your king." },
    { rival:"gwen", name:"Two files", player:"white", goal:"mate",
      start:"8/5k2/8/8/8/7R/R7/6K1 w - - 0 1",
      rule:"Deliver mate with two rooks.", hint:"Cut off a rank, then give check with the other rook." }
  ]},
  decimal: { name:"FM Continental Cup", rounds:[
    { rival:"carl", name:"A distant passer", player:"white", goal:"promote",
      start:"8/5k2/8/P4pp1/5P2/6K1/8/8 w - - 0 1",
      rule:"Promote before Black can break through.", hint:"Your outside passer is beyond the black king’s reach." },
    { rival:"kit", name:"The queen’s net", player:"black", goal:"mate",
      start:"8/8/8/2q5/5k2/8/7K/8 b - - 0 1",
      rule:"Play Black. Mate with king and queen.", hint:"Leave the defender a move while you bring your king closer." }
  ]},
  fortuna: { name:"IM Masters Cup", rounds:[
    { rival:"hugo", name:"The open file", player:"black", goal:"mate",
      start:"3r2k1/3r1ppp/8/8/8/8/5PPP/4R1K1 b - - 0 1",
      rule:"Play Black. Exploit the weak back rank.", hint:"Force the enemy rook to block on the first rank." },
    { rival:"bea", name:"The reserve tempo", player:"white", goal:"promote",
      start:"8/4k3/8/4K3/4P3/8/7P/8 w - - 0 1",
      rule:"Promote against the lone king.", hint:"Use your h-pawn to draw the king away from the centre." }
  ]},
};

export type Stage = 0 | 1 | 2 | 3;
export function trial(id: DuelId, stage: Stage) {
  if (stage === 3) return FINALS[id];
  if (stage === 1 || stage === 2) return CUPS[id]?.rounds[stage - 1];
}

export function nextStage(id: DuelId, stage: Stage): Stage | null {
  if (!FINALS[id] || stage === 3) return null;
  if (!CUPS[id] || stage === 2) return 3;
  return stage === 0 ? 1 : 2;
}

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

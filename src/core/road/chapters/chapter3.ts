// Os textos do capítulo 3: o campeonato nacional. A história inteira está em docs/historia.md.
import type { PersonId } from "../people";
import type { DuelStory } from "../story";
import { MATE_RULES } from "./rules";
import type { Lines, RivalLines } from "./types";

export const STORY_3: Record<"presto" | "penny" | "vance", DuelStory> = {
  presto: {
    rival: "presto",
    title: "Nothing up my sleeve",
    goal: "Round 1: play Presto, at board one",
    challenge: "Watch my left hand. Nothing there! Now watch f2. Actually, no. Don't watch f2.",
    rules: MATE_RULES,
    victory: "You looked at the right hand! Nobody ever looks at the right hand. Here, keep my coin. It always lands on heads.",
    prize: { name: "Two-headed coin", text: "Heads on both sides. Useful for anyone who likes to go first." },
    tips: {
      mated: "Ta-da! After each of my moves, ask what I want to do next. Start with f2: my queen and my bishop both look at it.",
      held: "A draw! My rabbit does that trick too. When you have more pieces, trade pieces, and keep your pawns.",
      resigned: "You left before the end of the trick! When a move scares you, count who attacks that square and who guards it.",
    },
  },
  penny: {
    rival: "penny",
    title: "Free pawns",
    goal: "Round 2: play Penny Pinch, at board one",
    challenge: "You left two pawns lying around, so I took them. Finders keepers. Do you have any more?",
    rules: MATE_RULES,
    victory: "Two pawns up, and I lost. That's bad math. Fine, take this old receipt. I never give things away, so please write that down.",
    prize: { name: "Very old receipt", text: "One melon, paid with one glowing button. Penny bought a whole box of receipts at the market." },
    tips: {
      mated: "I kept the pawns and got the king too! You're behind in pawns, so attack quickly, while my pieces are still at home.",
      held: "A draw, and I kept the change. Put your rooks on the open lines early. If the game goes quiet, my extra pawns win.",
      resigned: "Two pawns down isn't broke! Your bishops already look at my king's side. Bring out the knights, castle, and join them.",
    },
  },
  vance: {
    rival: "vance",
    title: "The national final",
    goal: "Round 3: play Sterling Vance for the title, at board one",
    challenge: "Tomorrow's headline: \"Vance attacks, crowd faints.\" I wrote it last week, so please play along.",
    rules: MATE_RULES,
    victory: "\"Vance loses, hair still perfect.\" Take the trophy. My statue was going to hold it. Now it'll just look surprised.",
    prize: { name: "National trophy", text: "Taller than the last one. It plays a fanfare, and nobody knows how to turn it off." },
    tips: {
      mated: "\"King found alone in the middle!\" Castle early, and leave the pawns in front of your king where they are.",
      held: "\"Vance survives!\" I'll take it. When my attack runs out of steam, my pieces are far from home. Strike back in the middle.",
      resigned: "You can't leave before my big attack! Stop one threat at a time, and trade off the pieces that get near your king.",
    },
  },
};

export const RIVALS_3: Record<"presto" | "penny" | "vance", RivalLines> = {
  presto: {
    turn: ["Pick a chair. That one? I knew it. I wrote it down this morning.", "My queen comes out early and waves at everybody. It's the best part of the show."],
    after: {
      1: ["You saw the trick! Please don't tell the rabbit. He thinks I'm a real wizard.", "Again, for no points? I have new sleeves."],
      2: ["I made Blitz's queen disappear. He noticed four moves later.", "One more show? Same trick, new hat."],
      3: ["Victor spotted the trick and drew. The rabbit clapped for him.", "One more show? I need to win him back."],
    },
  },
  penny: {
    before: {
      0: ["Did you know the pens here are free? I have nineteen.", "I'm playing Tom. He gives away so much time, and time is money."],
    },
    turn: ["Tom left a rook out all morning, so I took it. One point for me.", "My rule is simple. If it's free, I take it. So, what have you got?"],
    after: {
      2: ["I checked our game again. Every pawn was free, and it still cost me a king.", "Another game? It's free, right?"],
      3: ["Gwen gave me a knight, a rook and her queen. I took them all. Then it was checkmate.", "Another game? I also accept coupons."],
    },
  },
  vance: {
    before: {
      0: ["You made the country's top 100! \"Vance signs autograph.\" Here you go. Rules are rules.", "My statue goes in the square, by the melons. The pigeons have been informed."],
      1: ["Victor asked for a rematch before I finished signing the score sheet.", "You have Penny next? Hide your pawns. Hide your pens, too."],
    },
    turn: ["Gwen gave me a rook. \"Vance says thanks, wins anyway.\" So it's you and me.", "I always go for the king. Nobody ever put a quiet move on the front page."],
    after: {
      3: ["\"{country} Has New Champion. Old One Still Taller.\" Nobody wants to print it.", "Another game? I need a better ending for the sign under my statue."],
    },
  },
};

/** Depois de 0, 1, 2 e 3 rodadas. */
export const PLAYER_LINES_3: Partial<Record<PersonId, readonly Lines[]>> = {
  speed: [
    ["Nationals! I ate today's breakfast yesterday, to save time.", "I've got Gwen first. She gives pieces away, and I take them. Four minutes, tops."],
    ["I took everything Gwen gave me. It was a trap. A fast one, at least.", "Presto's next. He says to watch his left hand. I don't have time to watch hands."],
    ["Presto made my queen disappear. I only noticed when I tried to move her.", "Tom's next. He's still on his way from last year."],
    ["Tom beat me! He thought for so long that I gave him a rook, just to see something move.", "Three losses, and I used eleven minutes in total. That has to be a record."],
  ],
  gwen: [
    ["I trained all year. Now I can give up a piece on move one.", "Fine, move two. The rules are very strict."],
    ["Blitz took my bishop before I let go of it. Then his king ran out of squares.", "Now I have Vance. I'm bringing him a rook. It's rude to come with nothing."],
    ["Vance took my rook, kept his king safe and thanked me. The worst kind of person.", "In the final he'll throw everything at your king. Castle, then open up the middle."],
    ["I gave Penny my queen. She looked so happy. It was mate in two.", "Third place! It's my best trophy ever. I'm thinking of giving it away."],
  ],
  tom: [
    ["I left home on Tuesday, so I'm nearly on time.", "Don't tell me my first move. I want it to be a surprise."],
    ["Penny won. Then she charged me for the chair.", "A fellow in a very tall hat watched my whole game. Nobody ever stays for the whole game."],
    ["Victor and I drew. He spent ten minutes on a single pawn.", "The tall hat was back. He ate a melon in the last row. With the skin on."],
    ["I won! I won a game! Give me a minute. Or forty.", "I found the right move and still had time left. Is this how other people live?"],
  ],
  kit: [
    ["I asked the barber for your haircut. He had questions.", "I'm playing Vance. I'll copy him until one of us gets confused."],
    ["Vance checkmated me while I was copying his hair.", "I've got Tom next. How do you copy somebody who doesn't move?"],
    ["I copied Tom. We both sat there for three hours. A draw!", "It was the best nap of my career."],
    ["I learned Presto's tricks by copying them. We drew, and I think I own a rabbit now.", "What are you doing after this? I'm doing that too."],
  ],
};

export const ARBITER_LINES_3: readonly Lines[] = [
  [
    "Nationals, on ice! They gave me a bigger badge. It's heavy on one side, so now I wobble too.",
    "A win is one point, a draw is half. You start with Presto, at board one.",
    "And rule seven still stands: a wobbly table gets a replay. Want to warm up against my knights?",
  ],
  ["One point! Penny is next, at board one. Count your pieces before you sit down.", "If a fellow called Pete comes by and taps the table twice, tell him I'm in here. Knights?"],
  ["Two out of two, and Vance has the same. That makes it the final.", "He wants me to announce him with a trumpet. I own a bell. Knights first?"],
  ["National champion! I rang the bell twice. It's a quiet bell.", "I should get back to my table. Somebody might be waiting. One game first, champion?"],
];

export const RESIDENTS_3: Partial<Record<PersonId, Lines>> = {
  bishop: ["The national hall has no roof, and nobody saw a thing. They say it went straight up.", "Straight up! What a strange way to travel. Another game?"],
  kid: ["They said I'm too young for nationals. So I raced the man who said it. He's a fan now.", "Race me while you wait? I've got three pawns and half a sandwich."],
  theory: ["I'm not playing this year. I'm writing a book about my third place. It's four hundred pages so far.", "You're the villain. A very polite one. A friendly game, for research?"],
  champion: ["Your scarf reaches the door now, dear. You keep growing, so I keep knitting.", "A friendly game? I'll knit with the other hand."],
};

/** A vendedora indica o próximo passo. */
export const VENDOR_LINES_3: Record<"presto" | "penny" | "vance", string> = {
  presto: "The melons froze, so now I sell melon ice cream. The nationals are at the chess club, under the rook banner. Presto's first. Check your pockets after.",
  penny: "One win! Penny's next, at the club. She bought my mother's old receipts, the whole box, for two coins. Then she asked for change.",
  vance: "The final, at the club! Vance wants his statue right in front of my melons. Please win.",
};

/** Quem assistiu à final, depois da vitória. */
export const FANS_3: Partial<Record<PersonId, Lines>> = {
  bishop: ["National champion! I clapped until somebody asked me to stop.", "Fancy a game? You move better than you used to. Less straight."],
  kid: ["You won! I'm in the photo too. That's my elbow.", "I beat you first, remember? Almost. Race me?"],
  theory: ["National champion! You're in my book about third place now. The chapter is called \"Why.\"", "A friendly game? I'll bring a pencil."],
  champion: ["National champion, dear! The scarf has its own suitcase now. The airline asked me if it was alive.", "A friendly game? I'll knit with the other hand."],
};

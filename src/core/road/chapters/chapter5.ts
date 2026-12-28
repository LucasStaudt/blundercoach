// Os textos do capítulo 5: as lendas de tinta. A história inteira está em docs/historia.md.
import type { PersonId } from "../people";
import type { DuelStory } from "../story";
import { MATE_RULES, PAWN_RULES } from "./rules";
import type { Lines, RivalLines } from "./types";

export const STORY_5: Record<"philidor" | "anderssen" | "morphy", DuelStory> = {
  philidor: {
    rival: "philidor",
    title: "The soul of the game",
    goal: "Play Philidor, in the chess club",
    challenge: "I'm only ink, but this much stayed on the page: pawns are the soul of chess. I bring nothing else. You may keep a knight.",
    rules: PAWN_RULES,
    victory: "Your pawns went arm in arm. It's all I ask of them. Take my page. Somebody wrote on it, and it wasn't me.",
    prize: { name: "The pawn page", text: "Glowing letters in the margin say: BACK IN FIVE MINUTES." },
    tips: {
      outrun: "My pawn found an open door. When no pawn of yours can stop mine, send your king or your knight at once.",
      "no-pawns": "You spent them like small coins. Place them in a diagonal line, so each one guards the next.",
      held: "The pawns locked arms, and nobody could pass. Before the last door shuts, trade a pawn and keep one road open.",
      mated: "Checkmate, and with so little! Without queens around, the king is a strong piece. Bring him out, but mind where he steps.",
      resigned: "You would leave all eight of them behind? Put your knight right in front of my fastest pawn. It makes a fine doorstop.",
    },
  },
  anderssen: {
    rival: "anderssen",
    title: "A gift for you",
    goal: "Play Anderssen, in the chess club",
    challenge: "I've already given away a rook and a knight, and you haven't even sat down! Let's see what the rest can do.",
    rules: MATE_RULES,
    victory: "You took the gifts and kept your king safe. That's the hard part. One more gift: my page. It glows a little.",
    prize: { name: "The gift page", text: "The glowing letters on this one say: PLEASE DO NOT MOVE." },
    tips: {
      mated: "Checkmate, with what I had left! Before you take a gift, ask which line it opens. And get your king to safety first.",
      held: "You had more pieces, and I had more fun. When you're ahead, trade queens, and my attack goes home.",
      resigned: "But you're winning! You start a rook and a knight ahead. Castle, trade pieces, and be patient with me.",
    },
  },
  morphy: {
    rival: "morphy",
    title: "Everybody out",
    goal: "Play Morphy, in the chess club",
    challenge: "I'll start without one of my knights, as an old courtesy. The others will be out before your tea is cold.",
    rules: MATE_RULES,
    victory: "Every one of your pieces had a job. I couldn't ask for a better last page. I've folded it into a cup for you.",
    prize: { name: "Legends Cup", text: "Unfold it and it glows: THE TABLE. The Park Master drops his badge." },
    tips: {
      mated: "Checkmate. In the opening, try not to move the same piece twice. Bring them all out, and then go hunting.",
      held: "A draw, and a good one. When the middle opens up, put a rook on the open line before your rival does.",
      resigned: "Please stay. Find the piece that hasn't moved yet, and move that one. It helps more often than you'd think.",
    },
  },
};

export const RIVALS_5: Record<"philidor" | "anderssen" | "morphy", RivalLines> = {
  philidor: {
    turn: ["The real Philidor lived long ago. I'm just the part that got printed.", "Say hello to the pawns before you sit. Everyone greets the queen. Nobody greets the pawns."],
    after: {
      1: ["I gave your pawns names. The third one is Margaret. She did very well.", "Shall we take the pawns for another walk?"],
      2: ["Anderssen offered me his bishop. I asked if he had any pawns.", "Shall we take the pawns for another walk? Margaret is ready."],
      3: ["\"Back in five minutes\"? No pawn wrote that. A pawn never goes back.", "Shall we take the pawns for another walk?"],
    },
  },
  anderssen: {
    before: {
      0: ["In his most famous game, the real Anderssen gave away both rooks and his queen. And won!", "I'm only his ink, but I do my best. See Philidor first. His page comes before mine."],
    },
    turn: ["A young woman called Gwen asked me to sign a pawn. Then she gave me the pawn.", "I like her very much. Now, what can I give you?"],
    after: {
      2: ["I'd offer you another rook, but you still have the last one.", "One more game? I'll find something to give away."],
      3: ["\"Please do not move\"? What terrible advice for a chess player!", "One more game? I'll find something to give away."],
    },
  },
  morphy: {
    before: {
      0: ["Good morning. I'm a few pages further on, so please take your time.", "My pieces are already dressed. They don't like to wait, but they're polite about it."],
      1: ["Anderssen is before me. He'll give you things. Say thank you, and look behind them.", "I'll be right here. Everyone on my side is up."],
    },
    turn: ["I can't tell you much about the real Morphy. I only know the moves he left us.", "In those, nobody stays in the back row for long. Shall we?"],
    after: {
      3: ["Thank you. For a moment, I felt printed in color.", "Shall we play again? My pieces never sat back down."],
    },
  },
};

export const RESIDENTS_5: Partial<Record<PersonId, Lines>> = {
  bishop: ["I shook hands with a man made of ink, and now I have a stain. It's diagonal! I'm never washing this shirt.", "Another game? I'll wear gloves."],
  kid: ["I raced the pawn man. He tells his pawns \"well done.\" I tell mine \"faster.\"", "Race me? I'm trying \"well done\" today."],
  speed: ["I asked Morphy for a fast game. His whole army was out before I found my chair. I have a hero now.", "A quick one? Everybody out! Go!"],
  theory: ["I've read about these three all my life. Today I met them and forgot my name.", "Nobody move the bookmark. I think it's holding them up. A friendly game?"],
  champion: ["They're so polite, dear, but they don't eat. I gave the cookies to a fellow in a very tall hat. He ate the plate, too.", "Your scarf reached the pond this morning. A friendly game?"],
};

/** O Mestre, a cada página: ele conhece aquela letra. A última é de depois da vitória sobre o Morphy. */
export const MASTER_LINES_5: readonly Lines[] = [
  ["Ink people in my club. I read all the rules, and there's nothing against it.", "They're cleaner than Blitz. A game against my knights?"],
  ["\"Back in five minutes.\" Everybody says that. It doesn't mean anything.", "It's just that I know somebody who writes his fives like that. Knights?"],
  ["\"Please do not move.\" That handwriting... No. It can't be.", "Never mind. Old eyes. Give me a game, it'll calm me down."],
  ["\"The table.\" I left mine this morning, to watch you play. You're the only thing I leave it for.", "Go outside, kid. I'm right behind you."],
];

/** A vendedora indica o próximo passo. */
export const VENDOR_LINES_5: Record<"philidor" | "anderssen" | "morphy", string> = {
  philidor: "Three gentlemen fell out of the Professor's book! They're in the chess club, on the west side. Philidor's first. He bowed to my smallest melon.",
  anderssen: "Anderssen's next, at the club. He bought a melon and gave it to the first person he saw. It was me.",
  morphy: "Morphy's the last one, at the club. Funny thing, by the way. There are a hundred suitcases by the fountain, and no bus came today.",
};

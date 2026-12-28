// Os textos do capítulo 6: a invasão. A história inteira está em docs/historia.md.
import type { PersonId } from "../people";
import type { DuelStory } from "../story";
import { MATE_RULES } from "./rules";
import type { Lines, RivalLines } from "./types";

export const STORY_6: Record<"scout" | "inspector" | "overlord", DuelStory> = {
  scout: {
    rival: "scout",
    title: "Five horses",
    goal: "Play Zib, by the melon stand",
    challenge: "Greetings, champion! We studied your game, and the horse is the best one. I brought five. They're all called Kevin.",
    rules: MATE_RULES,
    victory: "All five Kevins! I'll put it in my report: humans strong, melons good. Here's your pass. And your roof. Sorry. We thought it was the lid.",
    rematch: {
      challenge: "The Kevins want to try again. They have been practicing the L. One of them does a J.",
      victory: "All five Kevins, again! I'll put it in my report. The report is only about you now.",
    },
    prize: { name: "Visitor pass", text: "The Inspector doesn't talk to anyone without one. There's melon on it." },
    tips: {
      mated: "Checkmate by Kevin! In the middle, a horse reaches eight squares. Use your pawns to keep them out of there.",
      held: "A draw! We have no word for that. You have a queen and two bishops, and I don't. Trade some horses and let them work.",
      resigned: "You give up? To horses? They're very flattered. Don't put two big pieces where one horse can jump at both.",
    },
  },
  inspector: {
    rival: "inspector",
    title: "No jumping the line",
    goal: "Show your pass to Inspector Vorm, by the lamp post in the square",
    challenge: "My pawns form a line. Please open it the proper way. I brought no horses, because horses jump the line.",
    rules: MATE_RULES,
    victory: "Line opened. Papers in order. And what is this in your pocket? A receipt? It's old. It's signed. It's beautiful.",
    prize: { name: "Stamped permit", text: "It allows one human to sit at one table, across from the Grand Overlord." },
    tips: {
      mated: "Checkmate, and filed. Behind my line wait a queen and two bishops. When the line opens, so do their roads. Castle before you open it.",
      held: "The line held. Trade a pawn, or even give one up, to open a file. Then put your rooks there. Files are my favorite thing.",
      resigned: "To resign, please use Form 88. We're out of Form 88. So go back and attack the pawn with the fewest guards. Twice.",
    },
  },
  overlord: {
    rival: "overlord",
    title: "The Grand Overlord",
    goal: "Take your chair at the Park Master's table. Victor is keeping it warm",
    challenge: "I left this table for five minutes, and nobody waited for me. So now I have three queens, and I don't need anybody.",
    rules: MATE_RULES,
    victory: "Three queens, and not one helped the others. Yours did. Wait. That old man has my friend's face. Why is he old?",
    rematch: {
      challenge: "Sit down, sit down. I still have three queens, but now they say good morning to each other.",
      victory: "You won again! Good. Now I have to come back tomorrow.",
    },
    prize: { name: "Planet Earth", text: "Returned to its owners, lightly used. The Inspector stamped it twice." },
    tips: {
      mated: "Checkmate. Queens see far. Keep your king behind his pawns, and count how many of my queens can reach him.",
      held: "A draw? Then we both keep waiting. A rook for a queen is a good trade for you. I'm only brave with three.",
      resigned: "You're leaving too? Everyone leaves this table. A small piece with a guard can chase a queen, and she has to run. Try that.",
    },
  },
};

export const RIVALS_6: Record<"scout" | "inspector" | "overlord", RivalLines> = {
  scout: {
    turn: [
      "You don't know me without the hat? It was for the ears. I bought your melons, watched your Tom and paid for your world championship.",
      "I was looking for Earth's strongest player. A small human with a sandwich beat me. So I told the fleet that she's your leader.",
      "Then I saw you play. Now the Kevins want a turn.",
    ],
    after: {
      1: ["The silver globe? That was a model. I like to put a sticker on things before I collect them.", "Again? The Kevins are rested. One of them is asleep."],
      2: ["The Inspector lost? He has a form for that. He's never had to look for it before.", "Again? The Kevins asked for you."],
    },
  },
  inspector: {
    before: {
      0: ["No pass, no conversation. This isn't a conversation. It's a notice.", "For a pass, see Zib, by the melons. Zib is always by the melons."],
    },
    turn: ["Name? Planet? Reason for resisting the invasion? Please stay inside the box.", "One Tom is playing the fleet's best player. It has been his move since lunch, so the fleet has to wait."],
    after: {
      2: ["One melon, paid with one button. So the clock had no button. So the turn never... Oh. Oh my.", "Please win slowly. I'm still reading. Or play me again. The line is back up."],
    },
  },
  overlord: {
    before: {
      0: ["I am the Grand Overlord, Lord of the Nine Lamps, Owner of the Table.", "Zib first, then the Inspector. Then me. I've waited this long. I can wait for lunch."],
      1: ["I left a message inside my button: \"Back in five minutes.\" Did nobody press it?", "Go and see the Inspector. Even I need his stamp to sit here."],
    },
    // Antes disto, o Victor devolve a cadeira (chair.ts).
    turn: [
      "I came back to finish an old game, and the other chair was empty.",
      "He kept that one for you. Nobody ever kept one for me.",
      "So now I collect planets. It's not the same. Your move, human.",
    ],
  },
};

export const RESIDENTS_6: Partial<Record<PersonId, Lines>> = {
  bishop: ["Their guards only look forward and sideways. I've crossed the square eleven times.", "I brought back tea, a map and somebody's hat. Another game? Quietly."],
  kid: ["The aliens think I'm the leader of Earth. I haven't said no.", "I gave them homework. Race me? That's an order."],
  speed: ["I warned the whole town in four minutes. Then I played nine aliens at once. I lost, but they're exhausted.", "A quick one, while we still have a planet?"],
  theory: ["Their rulebook has four hundred volumes. I've never been so happy in an emergency.", "Volume nine: \"A clock without its button cannot pass the turn.\" Who loses a button?"],
  champion: ["The scarf is finished, dear. I tied it to their luggage. Nobody leaves without saying goodbye.", "Now go and play. It's a very good knot."],
};

/** O Mestre, conforme o duelo pendente. */
export const MASTER_LINES_6: Record<"scout" | "inspector" | "overlord", Lines> = {
  scout: ["I only ever leave my table to watch you play. And that's when they come. They've taken both seats.", "Rule seven gives us three games: Zib, the Inspector, and the tall one at my table. You're our champion."],
  inspector: ["My eyes aren't what they were. The one at my table, did he just tap it twice?", "Never mind. The Inspector's by the lamp post. Bring your papers."],
  overlord: ["The crown is new. So is the coat. But he taps the table twice before he moves. I only ever knew one person who did that.", "I can't play, I'm the arbiter. Take my chair, kid. And win. I need to ask him something."],
};

/** A vendedora indica o próximo passo. */
export const VENDOR_LINES_6: Record<"scout" | "inspector" | "overlord", string> = {
  scout: "Aliens, on my street! And what do they want? Melon! Zib's right here at my stand. Please beat him, he's eating my whole stand.",
  inspector: "Next is the Inspector, by the lamp post in the square. He wants a receipt for every melon. I told him Penny has the old ones.",
  overlord: "That's their boss, at the Park Master's table. He keeps looking at the other chair. Go on. We're all right behind you.",
};

/** Os amigos que vieram ajudar, na praça e em volta dela. */
export const FRIENDS_6: Partial<Record<PersonId, Lines>> = {
  presto: ["I borrowed my old coin from your pocket. Heads, so you play White! What a surprise.", "The aliens checked the coin. Theirs have two heads too."],
  penny: ["They said it would only take five minutes, so I'm charging them for parking. By the minute."],
  vance: ["Shh. I'm a statue. I've been spying on them for two hours. \"Vance finally stands still.\""],
  decimal: ["The computer gives us a 0.0 percent chance. So I turned it off. It's very quiet. I like it."],
  fortuna: ["Are you wearing the lucky sock? Good. It's not for luck. It gets cold at that table."],
  sylvie: ["I said sorry to every guard on the north side. Four of them started crying and went home."],
  philidor: ["Their smallest soldiers march in front, and nobody thanks them. So I did. Eleven have changed sides."],
  anderssen: ["Gwen and I gave the guards a cake, two chairs and a bicycle. Now their hands are full."],
  morphy: ["The whole town is out of bed, and everyone has a job. It's the best opening I've ever seen."],
  gwen: ["I gave them your national trophy. It won't stop playing the fanfare. They want to give it back."],
  carl: ["I moved all the grandparents to a corner, behind three big guys. It's called castling."],
  tom: ["I'm playing their best player. They can't attack until I move. I'm thinking."],
  kit: ["Blorp. It's me, Kit! I've been copying them since noon. They made me a captain."],
  bea: ["I'm sneaking up on them backwards. They think I'm leaving."],
  hugo: ["My elbow told everybody. Nobody listens to an elbow."],
};

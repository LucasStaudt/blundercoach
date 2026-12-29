// Os textos do capítulo 4: o título de Grande Mestre e o mundial. A história inteira está em docs/historia.md.
import type { PersonId } from "../people";
import type { DuelStory } from "../story";
import { MATE_RULES, PAWN_RULES } from "./rules";
import type { Lines, RivalLines } from "./types";

export const STORY_4: Record<"decimal" | "fortuna" | "sylvie", DuelStory> = {
  decimal: {
    rival: "decimal",
    title: "Point three",
    goal: "Round 1: play Dex Decimal, at board one",
    challenge: "You start one pawn ahead. My computer says that's enough to win. I still give myself 61.4 percent. It has never met you.",
    rules: PAWN_RULES,
    victory: "Error. No, wait. That's a feeling. I think it's surprise, 8.7 out of 10. Give me your paper. I'll sign it.",
    prize: { name: "The last norm", text: "The last great result you needed. Now you only need a rating of 2500, and you're a Grandmaster." },
    tips: {
      outrun: "My pawn needed fewer moves than yours. Count both races before you run, and use your rook to slow mine down.",
      "no-pawns": "Zero pawns left. I counted twice. Keep your rook active, but don't leave pawns behind without a guard.",
      held: "0.00, a draw. On the left you have three pawns against my two. Push there, trade, and one of yours will run free.",
      mated: "Checkmate, 100 percent. Your king was locked behind his own pawns. Give him a square to step out to.",
      resigned: "You had a chance and used 0 percent of it. Your rook owns the open file. Slide it to the seventh row, where my pawns live.",
    },
  },
  fortuna: {
    rival: "fortuna",
    title: "The unlucky squares",
    goal: "Round 2: play Fortuna Bell, at board one",
    challenge: "Dark squares are bad luck, so my pawns all start on light ones. I left one bishop at home, too. In a circle of salt.",
    rules: MATE_RULES,
    victory: "I knew it. I put my left shoe on first today. Here, take one of my lucky socks. The luck likes you better.",
    prize: { name: "Lucky sock", text: "Just the left one. It has been washed. Once." },
    tips: {
      mated: "Checkmate! I touched wood the whole time. My queen walks on every color, so check where she can land before you attack.",
      held: "A draw, the luckiest way of not losing. You have an extra bishop, so trade the other pieces and let him decide the game.",
      resigned: "Don't go, it's bad luck! I have no bishop for the dark squares, so they're hard for me to guard. Put your knights and your bishop there.",
    },
  },
  sylvie: {
    rival: "sylvie",
    title: "The world final",
    goal: "Round 3: play Sylvie Sol for the world title, at board one",
    challenge: "The announcer just called you Grandmaster. You looked over at the other chair. Sorry, did you expect someone else?",
    rules: MATE_RULES,
    victory: "Listen to that crowd. I'm supposed to stand up and give you the stage. Can I stay for one more game?",
    prize: { name: "World trophy", text: "A silver globe, and you're the champion of all of it. The sticker underneath says: Property of the sponsor." },
    tips: {
      mated: "Checkmate. Sorry! I always look for pieces that nobody guards. Before each move, check that all of yours have a friend.",
      held: "A draw, so I keep the title. Sorry! When you're ahead, make a pawn that none of my pawns can stop, and my pieces will have to run after it.",
      resigned: "Was it something I did? Sorry! If you lose a piece, don't leave. Put the others on good squares. I make mistakes too.",
    },
  },
};

export const RIVALS_4: Record<"decimal" | "fortuna" | "sylvie", RivalLines> = {
  decimal: {
    turn: ["I slept 7.9 hours and chewed each bite 22 times. I am ready.", "I've played this position 4,000 times at home. Never against somebody who blinks."],
    after: {
      1: ["I asked the computer why I lost. It said \"interesting.\" It has never said that before.", "Again? I'd like to check if the feeling comes back."],
      2: ["I beat Carl. He was 100 percent castled.", "A game for no points? I'm 84.2 percent sure I'd enjoy it."],
      3: ["Kit copied me, and I copy the computer. So the computer drew against itself.", "One more? I've stopped counting. I stopped nine minutes ago."],
    },
  },
  fortuna: {
    before: {
      0: ["Never say \"good luck\" in here. Say \"mind the ladder.\" It's safer.", "I'm playing Carl. I brought my lucky coin, my lucky sock and my other lucky sock."],
    },
    turn: ["Carl castled on move four. Four! Terrible number. I had to win with my eyes half closed.", "Round two, board one. Two plus one is three, and three is good. Sit down, left side first."],
    after: {
      2: ["A Grandmaster! I saw it in my tea. I also saw three strangers and a lot of luggage, but it was old tea.", "Another game? Walk around the table once, to be safe."],
      3: ["Bea went backwards and I went around the bad squares, so we never met. A draw!", "Third place. Three is my lucky number, since a minute ago. Another game?"],
    },
  },
  sylvie: {
    before: {
      0: ["Sorry, is this your chair? It's everybody's chair? Then sorry, everybody.", "I'm playing Hugo. I wrote him a card that says sorry. It's for later."],
      1: ["I won in nineteen moves and apologized in seventeen of them.", "You have Fortuna next? She's lovely. I once stepped on her lucky shoelace. I still send flowers."],
    },
    turn: ["You have two points and I have two points, so one of us is going to be sad. Sorry.", "Nobody has surprised me in years. I'd really like that. If it's not too much trouble."],
    after: {
      3: ["I'm going to sleep so well tonight. It's lovely, not being the best at something.", "Could we play again? No pressure. Sorry. A little pressure."],
    },
  },
};

export const PLAYER_LINES_4: Partial<Record<PersonId, readonly Lines[]>> = {
  // A menina não joga, mas estava no sonho do começo: ela conta cada rodada até o título.
  kid: [
    ["\"Kid Champion\" is a title, not an age. I checked. I can keep it forever.", "You got this far because of me. I want that on the trophy. Race me?"],
    ["I watched round one through the club window. Bishop held me up. Diagonally.", "Win the IM Masters Cup to become a Grandmaster. Try to be awake for it. Race me?"],
    ["\"Please welcome our newest Grandmaster, {name}!\" That was me. The announcer had a microphone, but I was louder.", "You were awake this time. I checked. Race me?"],
  ],
  kit: [
    ["I copied you for years, and look, it got me into the world championship!", "I'm playing Bea. She does everything backwards. I should have brought a mirror."],
    ["Bea goes backwards, so I went backwards too. She's had more practice.", "How do you win your games? Slowly, please. I'm writing it down."],
    ["Hugo had a hunch, so I had one too. The same one. A draw!", "Dex is next. He copies a computer. Can you copy a copy?"],
    ["I drew with Dex! And in the middle, I made a move of my own. By accident. It was good.", "Please don't tell anybody. I have a reputation."],
  ],
  carl: [
    ["I castled my way to the world championship. Nobody can believe it. Me neither.", "Fortuna's first. I castle on move four. I hope she likes fours."],
    ["She does not like fours.", "My king was very safe. My other fifteen pieces had a hard day."],
    ["Dex said my castling was 100 percent correct. Then he took everything else.", "I have one idea left. It's a bit wild. I can't even say it out loud."],
    ["I castled on the OTHER side! The long way! And I won!", "I'm a new man. My king has a new view."],
  ],
  bea: [
    ["I always step back first. You jump farther that way.", "I walked here backwards, so I saw who was following me. A fellow in a very tall hat. The hat had ears."],
    ["Kit and I backed away from each other for thirty moves. Kit hit the wall first.", "Sylvie's next. I'll take a step back and see what happens."],
    ["Every time I stepped back, Sylvie stepped forward. And said sorry.", "Now I have Fortuna. She avoids half the board. We may never meet."],
    ["We never met. A draw!", "I'm fifth, but if you read the list from the bottom, I'm fourth. I always read from the bottom."],
  ],
  hugo: [
    ["I don't calculate. I get a hunch in my left elbow, and I trust it.", "The elbow says I'll beat the world champion today."],
    ["The elbow was wrong.", "It also says somebody is coming for your table. It doesn't do names."],
    ["Kit and I had the same hunch at the same time. A draw, and a little spooky.", "Carl's next. The elbow says he'll castle. Everybody's elbow says that."],
    ["Carl castled on the long side. The elbow never saw it coming.", "Eighth in the whole world! My mother is going to be unbearable."],
  ],
};

export const ARBITER_LINES_4: readonly Lines[] = [
  [
    "The world championship, in my club! The sponsor chose us himself. Shy fellow. Never takes off his hat.",
    "He asked if my table in the square was taken. I said yes. By me.",
    "You start with Dex, at board one. A win is one point, a draw is half. Knights first?",
  ],
  ["That was your last norm! Win the next qualifier and the IM Masters Cup to reach 2500.", "Fortuna's next, at board one. Don't walk under anything. Knights first?"],
  ["Grandmaster! I'm not crying. The badge is poking me.", "One game left. Sylvie has two points, same as you. It's for the world. Knights first?"],
  ["World champion. And I remember when you couldn't reach the pieces.", "I stayed until the last move, so nobody kept my table warm. It's only one afternoon. What could happen? One game, champion?"],
];

export const RESIDENTS_4: Partial<Record<PersonId, Lines>> = {
  bishop: ["Players from all over the world, and every one of them walks in straight lines. I'm trying to help.", "Another game? If I lose, I'll tell them it was the wind again."],
  speed: ["I filled in the entry form so fast that I signed up for a baking contest. I came in second.", "A quick game? I've got a cake in the oven."],
  theory: ["I'm writing the official book of this championship. Chapter one is about the chairs.", "The vendor lent me that glowing button. It makes a lovely bookmark. A friendly game?"],
  champion: ["The scarf goes around the club now, dear. Twice.", "The sponsor saw it and said his boss has been cold for years. Such a nice man. A friendly game?"],
};

/** A vendedora indica o próximo passo. */
export const VENDOR_LINES_4: Record<"decimal" | "fortuna" | "sylvie", string> = {
  decimal: "The whole world is in our chess club, under the rook banner! Dex is first. He weighed my melons. Twice.",
  fortuna: "Win the IM Masters Cup to become a Grandmaster! Fortuna's at the club. She buys melons in pairs, so none of them feels alone.",
  sylvie: "The world final, at the club! Sylvie paid for a melon, said sorry, and paid again. The sponsor took all the others.",
};

/** Quem assistiu à final, depois da vitória. */
export const FANS_4: Partial<Record<PersonId, Lines>> = {
  bishop: ["Champion of the world! I ran here in a straight line. That's how happy I am.", "Don't tell anyone about the line. Game?"],
  kid: ["World champion! All those people clapping, and you still looked for a chair. I saved you one. It's the small one.", "I was your first win. I want that on the trophy. Race me?"],
  theory: ["World champion! My official book needed a last chapter. The chairs will have to move over.", "I'll be up late tonight with an older book and a glowing bookmark. A friendly game first?"],
  champion: ["World champion, dear! I cried a little, into the scarf. It's long enough for everybody.", "A friendly game? The kettle's still on."],
  speed: ["World champion! I clapped so fast that it sounded like one clap.", "A quick one, before you get famous?"],
};

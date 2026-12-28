import type { DuelId, DuelLoss } from "../chess/duel";
import type { PersonId } from "./people";
import { STORY_3 } from "./chapters/chapter3";
import { STORY_4 } from "./chapters/chapter4";
import { STORY_5 } from "./chapters/chapter5";
import { STORY_6 } from "./chapters/chapter6";
import { LOSING_RULE, MATE_RULES, PAWN_RULES } from "./chapters/rules";

/** O texto de cada duelo. As regras ficam em core/chess/duel.ts. */
export interface DuelStory {
  rival: PersonId;
  title: string;
  /** O que a pessoa precisa fazer agora, no alto da cidade. */
  goal: string;
  challenge: string;
  rules: readonly string[];
  victory: string;
  /** O que ele diz depois de já ter perdido, quando a primeira conversa não faz mais sentido. */
  rematch?: { challenge: string; victory: string };
  /** O que se ganha com a vitória: uma peça para o time ou, depois que ele está completo, um objeto. */
  prize: { piece: "p" | "b" | "n" | "r" | "q" | "k"; text: string } | { name: string; text: string };
  /** A dica muda com o jeito de perder. Num duelo de mate, alguns jeitos nem existem. */
  tips: Partial<Record<DuelLoss | "resigned", string>>;
}


export const STORY: Record<DuelId, DuelStory> = {
  simul: {
    rival: "sylvie",
    title: "Bonus · Fifteen moves",
    goal: "Last fifteen moves against the world number one, in the square",
    challenge: "Forty boards, and only one of me. If I say sorry before I move, it's a good move. Sorry. I start with everything, and you start with your pawns.",
    rules: ["Make fifteen moves without getting checkmated.", "You don't have to win. A draw is fine too."],
    victory: "Fifteen moves, and you're still here! The baker lasted nine, and he brought a book. Give me one of your pawns. I'll sign it.",
    prize: { name: "Signed pawn", text: "\"To the one who was still there. Sorry. Sylvie Sol, world number one.\"" },
    tips: {
      mated: "Checkmate. Sorry! Before each move, look at every check I could give you. And keep a free square next to your king.",
      resigned: "Oh no, you don't have to win! You only have to stay. Keep some pawns around your king and count to fifteen.",
    },
  },
  kid: {
    rival: "kid",
    title: "Pawn race",
    goal: "Race the Kid Champion, down the path south of the square",
    challenge: "Pick a pawn. Give it a name if you like. Mine's called Lightning.",
    rules: ["Get a pawn to the far end of the board before she does.", LOSING_RULE],
    victory: "Lightning wants a rematch. I told him to get in line. Bishop called next.",
    rematch: {
      challenge: "Lightning has a new name. Lightning the Second. Same pawn, though.",
      victory: "Right. Lightning the Third. Has a nice ring to it.",
    },
    prize: { piece: "p", text: "Your first win. Look for Bishop by the chapel." },
    tips: {
      outrun: "You were so busy running you forgot I was running too. Block my fastest pawn with your king.",
      "no-pawns": "Your pawns were all alone. Keep them side by side. When one steps forward, its neighbor guards it.",
      held: "We got stuck! Trade a pawn when the road is blocked, so another one can get through.",
      mated: "Checkmate! Kings should look around more.",
      resigned: "Giving up already? Count first! If your pawn needs fewer moves than mine, just run.",
    },
  },
  bishop: {
    rival: "bishop",
    title: "Duel with Bishop",
    goal: "Beat Bishop, by the chapel on the east side",
    challenge: "See that pale path across the board? That's my road. Can you get a pawn past me?",
    rules: ["Get a pawn to the far end of the board.", LOSING_RULE],
    victory: "You found a road I couldn't take. I'll cover the diagonals from now on.",
    rematch: {
      challenge: "I drew a map of your last win. No more shortcuts.",
      victory: "Another shortcut. I'll need a bigger map.",
    },
    prize: { piece: "b", text: "The bishops join your team." },
    tips: {
      "no-pawns": "My bishop only walks on light squares. Rest your pawns on dark ones, and step on a light one when it can't see you.",
      held: "Nobody got through. Bring your king along: pawns need an escort.",
      mated: "Checkmate, on a diagonal. Naturally.",
      resigned: "Leaving so soon? Three pawns are a lot for one bishop. Move them up together, with your king in front. How dull, but it works.",
    },
  },
  master: {
    rival: "master",
    title: "The Park Master",
    goal: "Sit down with the Park Master, at the table in the square",
    challenge: "Pick a side. Leave that folded score sheet under the short leg, though. It's holding up the table.",
    rules: PAWN_RULES,
    victory: "I haven't had to think that hard since Pete sat there. Take my knights. Same time tomorrow?",
    rematch: {
      challenge: "I found two old knights in a drawer. They remember the moves better than I do. Sit down.",
      victory: "Again! These knights are older than you. So am I. Same time tomorrow?",
    },
    prize: { piece: "n", text: "The knights join your team." },
    tips: {
      outrun: "You were watching my knights. You should have been watching my pawns.",
      "no-pawns": "Knights love lonely pawns. Before you move, look at every square my knights can jump to.",
      held: "A draw, so you clean the pieces. Next time, trade a pawn to open a road, and send your king along with the next one.",
      mated: "Checkmate. I did say it was a friendly table, not a friendly game.",
      resigned: "Never resign, kid. I once won a game because the other fellow fell asleep.",
    },
  },
  speed: {
    rival: "speed",
    title: "Rooks in a hurry",
    goal: "Round 1: play Blitz, at board one",
    challenge: "Rooks! Fast, straight, no thinking. Like me. Ready? Go. Why aren't you going?",
    rules: PAWN_RULES,
    victory: "Wait, it's over? I was already thinking about the next game. Take the rooks, they slow me down.",
    prize: { piece: "r", text: "The rooks join your team." },
    tips: {
      outrun: "Ha! My pawn sprinted. Count the squares: if I get there first, stop me before you run.",
      "no-pawns": "First my rooks go to your back row and take what nobody guards. Bring your knights and bishops out, and let them guard each other.",
      held: "A draw? We could have played three more games in that time! Push a pawn when nothing else moves.",
      mated: "Checkmate! Your king was stuck behind its own pawns. Give it a square to run to.",
      resigned: "Done already? You're even faster than me. Respect.",
    },
  },
  theory: {
    rival: "theory",
    title: "By the book",
    goal: "Round 2: play the Professor, at board one",
    challenge: "According to my notes, you lose in 34 moves. Shall we check?",
    rules: MATE_RULES,
    victory: "Fascinating. You left the book on move eleven, and there I was, all alone. My queen would like to travel with you.",
    prize: { piece: "q", text: "The queen joins your team." },
    tips: {
      mated: "A queen needs a helper to give mate. Next time, chase away the helper and keep your rooks connected.",
      held: "A draw, says the rulebook. When you are ahead, leave the enemy king a square to walk on until you see the mate.",
      resigned: "Page one, line one: nobody has ever won by resigning.",
    },
  },
  champion: {
    rival: "champion",
    title: "The regional final",
    goal: "Round 3: play Nana for the title, at board one",
    challenge: "I made cookies, dear. They're for the winner, so I've already had two.",
    rules: MATE_RULES,
    victory: "Oh my. Nine years, and you didn't even let me finish the sleeve. Check under the trophy, dear. I tucked your ticket there. No date on it. You get to choose.",
    prize: { piece: "k", text: "Your team is complete, and the regional trophy is yours." },
    tips: {
      mated: "Checkmate, dear. You were so busy attacking that you forgot to castle. Tuck your king in first.",
      held: "A draw, so I keep the trophy. When you have more pieces, trade them off and bring your king to help.",
      resigned: "Never leave a game half knitted, dear. Before each move, look for a piece of yours that nobody guards. Loose stitches get pulled.",
    },
  },
  ...STORY_3,
  ...STORY_4,
  ...STORY_5,
  ...STORY_6,
};

/** Um cartão que cobre a cidade. Uma linha em branco separa os parágrafos. */
export interface Card {
  title: string;
  text: string;
  note?: string;
}

/** Logo depois de vencer o chefão. */
const PROOF = {
  title: "One melon, paid",
  text: "The Inspector looks up from Penny's old receipt. The Overlord once paid for a melon with the button of his own chess clock. Without it, he could never pass the turn, so his time ran out. By the rules, he lost this game fifty-seven years ago.\n\n\"Fifty-seven?\" says the Park Master. \"I stopped counting at forty.\"",
};

const THE_END = {
  title: "Your turn, Pete",
  text: "The Park Master pulls the folded score sheet out from under the short leg and puts every piece back where it was. The table starts to wobble. \"I saw the clock,\" he says. \"I never claimed the win. I kept your chair. I only ever left it to watch the kid play. You said five minutes.\"\n\n\"It was five minutes,\" says the Grand Overlord, very quietly. \"On my planet.\"\n\nThe Park Master has one question. \"Did you get the melon?\" The Grand Overlord takes it out of his coat. It's still cold.\n\nThe Park Master has had fifty-seven years to think about his move. He pushes one pawn, one square. \"Your turn.\"",
};

const EPILOGUE = {
  title: "The other chair",
  text: "The fountains are full of coins. Somebody has dropped in a chess clock. Somebody else has dropped in a business card that says \"runner-up.\" Nobody wants to be the first to say goodbye, so nobody does.\n\nOne morning, the Park Master and Pete go to get a melon. \"Back in five minutes,\" they say. You sit down to keep the table warm. A kid you've never seen walks up, holding three pawns in one hand. You remember the applause in that old dream. All you can hear now is the scrape of a chair.\n\n\"Are you waiting for somebody?\"\n\nYou look at the empty chair. \"I think I was,\" you say. \"Sit down. Mind the table, it wobbles.\"",
};

/** O que se lê ao chegar em um capítulo novo. O primeiro começa na criação do personagem, e o 7 é o final. */
export const CHAPTER_OPENING: Partial<Record<number, readonly Card[]>> = {
  2: [
    {
      title: "Chapter 2: The bus to the sea",
      text: "For years, the Park Master saved you a seat after school. Today there's a bus ticket on it.\n\nThe regional tournament starts tomorrow by the sea. You turn to wave goodbye. The whole square is on the bus. The vendor bought a ticket for the stand.",
    },
  ],
  3: [
    {
      title: "Chapter 3: The missing roof",
      text: "You packed a bigger bag for the national championship. Then the national hall lost its roof overnight. The whole roof. Nobody has found it. The organizer dialed a wrong number and landed in a group chat with five northern chess clubs. All five offered to host. You picked one.\n\nThe vendor packed the stand again. The Park Master booked two seats on the plane. One of them is empty. He says it's taken.",
    },
  ],
  4: [
    {
      title: "Chapter 4: Two letters and a planet",
      text: "Two fountains, a garden and gold set into the stone. You almost walk past your own square. Then you hear the unmistakable knock of a wobbly table.\n\nThe world championship is being held right here. A sponsor nobody knows is paying for everything, on one condition: it had to be this town. First the two letters. Then the planet.\n\nOn the seat opposite yours, someone has left three pawns. One has LIGHTNING scratched into its base.",
    },
  ],
  5: [
    {
      title: "Chapter 5: The people on the page",
      text: "You're the champion of the world. That night, the Professor falls asleep over a book of old chess games, with the vendor's glowing button as a bookmark.\n\nIn the morning, three players have stepped off the pages. They're made of ink and old moves. Each one has set up a board and kept the other chair free. Each one is holding a page with something glowing in the margin, and they'll only trade it for a game.",
      note: "The legends' lines are fiction, written for this game. Only the idea that pawns are the soul of chess is Philidor's own.",
    },
  ],
  6: [
    {
      title: "Chapter 6: Five minutes",
      text: "BACK IN FIVE MINUTES. PLEASE DO NOT MOVE THE TABLE.\n\nThere's only one table in town that never moves. You run outside. Three visitors from beyond the stars are waiting between the fountains. Their guards have surrounded the town. They asked first.\n\nThe visitors say that time is up, so the table is theirs. And the square under it. And the planet, since it's attached.\n\nThe Park Master holds up his badge. \"Rule seven,\" he says. \"That table wobbles. We get a replay.\"",
    },
  ],
  7: [PROOF, THE_END, EPILOGUE],
};

/** O que fazer quando o próximo rival está no salão e a pessoa, na rua. */
export const GO_TO_HALL = "Walk into the chess club, the house with the rook banner on the west side";
/** No lugar do próximo passo, depois do final. */
export const NOTHING_LEFT = "The end. Everybody in town is up for another game";

import type { DuelId, DuelLoss } from "../chess/duel";
import type { PersonId } from "./people";

/** O que fazer quando o próximo rival está no salão e a pessoa, na rua. */
export const GO_TO_HALL = "Walk into the chess club, the yellow house on the west side";

/** O texto de cada duelo. As regras ficam em core/chess/duel.ts. */
export interface DuelStory {
  rival: PersonId;
  title: string;
  /** O que a pessoa precisa fazer agora, no alto da cidade. */
  goal: string;
  challenge: string;
  rules: readonly string[];
  victory: string;
  /** A peça que entra no time com a vitória. */
  prize: { piece: "p" | "b" | "n" | "r" | "q" | "k"; text: string };
  /** A dica muda com o jeito de perder. Num duelo de mate, alguns jeitos nem existem. */
  tips: Partial<Record<DuelLoss | "resigned", string>>;
}

const LOSING_RULE = "A draw counts as a loss. So does running out of pawns.";
const MATE_RULES = ["Give checkmate, like in a normal game.", "A draw counts as a loss."];

export const STORY: Record<DuelId, DuelStory> = {
  kid: {
    rival: "kid",
    title: "Pawn race",
    goal: "Race the Kid Champion, down the path south of the square",
    challenge: "Three pawns each. First one across wins. I never lose!",
    rules: ["Get a pawn to the far end of the board before she does.", LOSING_RULE],
    victory: "That didn't count. The sun was in my eyes.",
    prize: { piece: "p", text: "Your pawns have won their first race." },
    tips: {
      outrun: "You were so busy running you forgot I was running too. Block my fastest pawn with your king.",
      "no-pawns": "Your pawns were all alone. Keep them side by side, so they guard each other.",
      held: "We got stuck! Trade a pawn when the road is blocked, so another one can get through.",
      mated: "Checkmate! Kings should look around more.",
      resigned: "Giving up already? I still had juice left.",
    },
  },
  bishop: {
    rival: "bishop",
    title: "Duel with Bishop",
    goal: "Beat Bishop, by the big house on the east side",
    challenge: "They call me Bishop because I only think in diagonals. Fancy a game?",
    rules: ["Get a pawn to the far end of the board.", LOSING_RULE],
    victory: "Outrun by a pawn. Count me in on your team.",
    prize: { piece: "b", text: "The bishops join your team." },
    tips: {
      outrun: "Even my king got there first.",
      "no-pawns": "My bishop only walks on light squares. Pawns on dark squares are safe from it.",
      held: "Nobody got through. Bring your king along: pawns need an escort.",
      mated: "Checkmate, on a diagonal. Naturally.",
      resigned: "Leaving so soon? Straight home, I suppose. How dull.",
    },
  },
  master: {
    rival: "master",
    title: "The Park Master",
    goal: "Sit down with the Park Master, at the table in the square",
    challenge: "You have your bishops, I have my knights. Mind the table, it wobbles.",
    rules: ["Get a pawn to the far end first, or give checkmate.", LOSING_RULE],
    victory: "Forty years at this table, and I lose to someone who can't reach the pieces. Take the knights. They like you.",
    prize: { piece: "n", text: "The knights join your team." },
    tips: {
      outrun: "You were watching my knights. You should have been watching my pawns.",
      "no-pawns": "Knights love lonely pawns. Before you move, look at every square my knights can jump to.",
      held: "A draw. In this park, a draw means you clean the pieces.",
      mated: "Checkmate. I did say it was a friendly table, not a friendly game.",
      resigned: "Never resign, kid. I once won a game because the other fellow fell asleep.",
    },
  },
  speed: {
    rival: "speed",
    title: "Rooks in a hurry",
    goal: "Round 1: play Blitz, at board one",
    challenge: "Rooks! Fast, straight, no thinking. Like me. Ready? Go. Why aren't you going?",
    rules: ["Get a pawn to the far end first, or give checkmate.", LOSING_RULE],
    victory: "Wait, it's over? I was already thinking about the next game. Take the rooks, they slow me down.",
    prize: { piece: "r", text: "The rooks join your team." },
    tips: {
      outrun: "Ha! My pawn sprinted. Count the squares: if I get there first, stop me before you run.",
      "no-pawns": "Rooks eat pawns that stand alone. Bring your bishops and knights out first, and let them guard the pawns.",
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
    victory: "Oh my. Nine years, and you didn't even let me finish the sleeve. Well played, dear. The trophy is heavy, use both hands.",
    prize: { piece: "k", text: "Your team is complete, and the regional trophy is yours." },
    tips: {
      mated: "Checkmate, dear. You were so busy attacking that you forgot to castle. Tuck your king in first.",
      held: "A draw, so I keep the trophy. When you have more pieces, trade them off and bring your king to help.",
      resigned: "Never leave a game half knitted, dear.",
    },
  },
};

/** O que se lê ao chegar em um capítulo novo. O primeiro começa na criação do personagem. */
export const CHAPTER_OPENING: Partial<Record<number, { title: string; text: string }>> = {
  2: {
    title: "Chapter 2: Tournament day",
    text: "A few years go by. Your shoes got bigger, and so did the rumors about the kid who beat the Park Master. Today the regional tournament is on at the chess club, the yellow house on the west side, and your name is on the list.",
  },
};

export const STORY_END = {
  title: "Regional champion!",
  text: "You have every piece, and a trophy that doesn't fit on your shelf. The national championship comes next. Pack a bigger bag.",
};

export const TOURNAMENT = {
  title: "Regional tournament",
  welcome: "Eight players, three rounds. A win is worth one point, a draw half a point. Win your game to move on to the next round. Look around first, everybody likes to talk.",
};

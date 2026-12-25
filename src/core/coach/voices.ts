import type { Fact, FactKind, PieceName } from "./facts";
import type { MoveIdea } from "./hints";

export type CoachId = "mabel" | "gus";

/** Um treinador é só um jeito de falar. O que ele diz vem sempre do mesmo fato. */
export interface Coach {
  id: CoachId;
  name: string;
  style: string;
  greeting: string;
  openingsGreeting: string;
  /** Quando a pessoa acha um lance bom e quando ainda não achou. */
  right: string;
  wrong: string;
  clean: string;
  explain: (fact: Fact) => string;
  /** O que procurar, sem dizer o lance. */
  hint: (idea: MoveIdea) => string;
  /** Por que o lance é bom, depois de mostrado. */
  reason: (idea: MoveIdea) => string;
}

const inMoves = (count: number) => (count === 1 ? "in one move" : `in ${count} moves`);
const both = ([first, second]: readonly [PieceName, PieceName]) =>
  first === second ? `two ${first}s` : `your ${first} and your ${second}`;

/** Gentil e sem termos técnicos. */
const MABEL: Coach = {
  id: "mabel",
  name: "Mabel",
  style: "Patient. Plain words, no jargon.",
  greeting: "Hello! Bring me a game, and we'll look at it together.",
  openingsGreeting: "I'll play a move, and you answer. If it goes wrong, we go back and try again.",
  right: "Lovely. That's a good move.",
  wrong: "Not quite. There's something better here, so take another look.",
  clean: "I looked at every move and found no big mistakes. Well played!",
  explain: (fact) => {
    switch (fact.kind) {
      case "missed-mate":
        return `You had a checkmate here ${inMoves(fact.moves)}, and it got away. When the other king is short of squares, look at every check before you choose a move.`;
      case "allowed-mate":
        return `After this move, ${fact.reply} leads to checkmate ${inMoves(fact.moves)}. It's easy to miss when you're busy with your own plan. Before you move, ask: can they check my king next?`;
      case "loose-piece":
        return fact.moved
          ? `Your ${fact.piece} landed on ${fact.square}, where the ${fact.taker} could take it for free. Before you let go of a piece, ask: who attacks this square, and who defends it?`
          : `This left your ${fact.piece} on ${fact.square} for the ${fact.taker} to take for free. Before each move, check which of your pieces has nobody looking after it.`;
      case "bad-trade":
        return fact.moved
          ? `On ${fact.square}, the ${fact.taker} could take your ${fact.piece}, and you don't get enough back for it. Before a trade, add it up: what do I give, and what do I get?`
          : `This let the ${fact.taker} take your ${fact.piece} on ${fact.square}, and you don't get enough back for it. Before you move, check which of your pieces can be taken, and by what.`;
      case "fork":
        return `This let the ${fact.piece} jump to ${fact.square} and attack ${both(fact.targets)} at once. You can only save one. Before you move, look for squares where one enemy piece could hit two of yours.`;
      case "lost-material":
        return `After ${fact.reply}, you end up losing material. Before you move, look at every capture and check the other side has, even the odd ones.`;
      case "missed-material":
        return `There was a ${fact.piece} to win here, and it got away. At the start of each turn, look at every piece you can take and count who defends it.`;
      case "worse-position":
        return fact.reply
          ? `Nothing was lost right away, but after ${fact.reply} the game got harder for you. Ask what the other side wants to do next, and whether your move stops it.`
          : "This move made the game harder for you. Ask what the other side wants to do next, and whether your move stops it.";
    }
  },
  hint: (idea) => {
    switch (idea.kind) {
      case "mate":
        return "You can win the game right now! Look at every way to check the king.";
      case "check":
        return "Look at the other king. Is there a way to check it?";
      case "capture":
        return `Something of theirs can be taken. Look at each ${idea.taken} they have.`;
      case "promote":
        return "One of your pawns is very close to becoming a queen.";
      case "castle":
        return "Your king would like a safer home.";
      case "rescue":
        return "One of your pieces is in danger. Can you find it, and a better place for it?";
      case "threat":
        return `You can make their ${idea.target} feel uncomfortable. What could attack it?`;
      case "develop":
        return "One of your pieces is still waiting on its first square. Who hasn't joined the game?";
      case "improve":
        return `Think about your ${idea.piece === "king" ? "king" : `${idea.piece}s`}. Could one of them do more from somewhere else?`;
    }
  },
  reason: (idea) => {
    switch (idea.kind) {
      case "mate":
        return "It's checkmate, and the game is yours.";
      case "check":
        return "It checks the king, so they have to answer you first.";
      case "capture":
        return idea.free
          ? `It takes the ${idea.taken}, and nobody can take back.`
          : `It takes the ${idea.taken}. They can take back, but you come out of it well.`;
      case "promote":
        return "Your pawn turns into a stronger piece.";
      case "castle":
        return "Your king gets a safe home, and a rook joins the game.";
      case "rescue":
        return `Your ${idea.piece} was in danger, and here it's safe.`;
      case "threat":
        return `It attacks their ${idea.target}, so now they have to worry.`;
      case "develop":
        return `It brings a new ${idea.piece} into the game.`;
      case "improve":
        return `Your ${idea.piece} does more from there.`;
    }
  },
};

/** Veterano de clube: resmunga do lance, nunca da pessoa, e usa os termos do xadrez. */
const GUS: Coach = {
  id: "gus",
  name: "Gus",
  style: "Grumpy club veteran. Real chess terms.",
  greeting: "Forty years at the club, and I've seen every blunder. Let's see yours.",
  openingsGreeting: "Everybody has a plan until move three. Pick a first move, and I'll test yours.",
  right: "Hm. That'll do. Good move.",
  wrong: "No. Look again. Checks, captures, threats, in that order.",
  clean: "No blunders. I checked twice. Don't let it go to your head.",
  explain: (fact) => {
    switch (fact.kind) {
      case "missed-mate":
        return `Mate ${inMoves(fact.moves)}, sitting right there on the board. And we played something else. Exposed king? Calculate every forcing check first. Always.`;
      case "allowed-mate":
        return `That move walks into ${fact.reply} and mate ${inMoves(fact.moves)}. King safety comes before plans. Run a blunder check: what are their forcing moves after mine?`;
      case "loose-piece":
        return fact.moved
          ? `The ${fact.piece} went to ${fact.square} en prise (free to capture), and the ${fact.taker} says thank you. Count attackers and defenders before you touch the piece, not after.`
          : `That left the ${fact.piece} on ${fact.square} hanging, and the ${fact.taker} just takes it. Loose pieces drop off. Scan for undefended ones before every move.`;
      case "bad-trade":
        return fact.moved
          ? `The ${fact.piece} on ${fact.square} for that? Bad trade. The ${fact.taker} takes it, and you're down material. Do the arithmetic before the exchange, not during.`
          : `That lets the ${fact.taker} take the ${fact.piece} on ${fact.square}, and what comes back isn't enough. Defended doesn't mean safe. Look at what's attacking.`;
      case "fork":
        return `Fork! The ${fact.piece} lands on ${fact.square} and hits ${both(fact.targets)} with one move. One of them goes. Check their forking squares before you commit.`;
      case "lost-material":
        return `${fact.reply} is the refutation, and it wins material by force. Checks, captures, threats: run through theirs before you play yours.`;
      case "missed-material":
        return `A ${fact.piece} was there for the taking, and that move let it go. Every turn starts the same way: what's hanging, theirs and yours?`;
      case "worse-position":
        return fact.reply
          ? `No piece lost, but ${fact.reply} takes over the game. Positional trouble counts too. Ask what their best plan is, then make it harder.`
          : "No piece lost, but that move hands over the game. Ask what their best plan is, then make it harder.";
    }
  },
  hint: (idea) => {
    switch (idea.kind) {
      case "mate":
        return "There's mate in this position. Forcing checks. All of them.";
      case "check":
        return "Checks, captures, threats. Start with the checks.";
      case "capture":
        return `Look at the captures. Count attackers and defenders on their ${idea.taken}s.`;
      case "promote":
        return "Passed pawns must be pushed. You've heard that one.";
      case "castle":
        return "King safety. Do I need to draw you a picture?";
      case "rescue":
        return "You have a piece under fire. Find it before they do.";
      case "threat":
        return `Their ${idea.target} is a target. Attack it with something cheaper, or something they can't chase off.`;
      case "develop":
        return "Development. You have a piece still asleep on the back rank.";
      case "improve":
        return `No fireworks here. Improve your worst piece. I'd look at the ${idea.piece}.`;
    }
  },
  reason: (idea) => {
    switch (idea.kind) {
      case "mate":
        return "Mate. Shake hands.";
      case "check":
        return "A forcing check. They answer to you now.";
      case "capture":
        return idea.free
          ? `Wins the ${idea.taken}. No recapture. Free is free.`
          : `Takes the ${idea.taken}. There's a recapture, and the exchange still favors you.`;
      case "promote":
        return "The pawn promotes. That's what it was for.";
      case "castle":
        return "King tucked away, rook in play. Two jobs, one move.";
      case "rescue":
        return `Gets the ${idea.piece} out of the line of fire.`;
      case "threat":
        return `Hits the ${idea.target} and gains a tempo (they must spend a move on it).`;
      case "develop":
        return `Develops the ${idea.piece}. Boring. Correct.`;
      case "improve":
        return `A better square for the ${idea.piece}. That's how games are won, slowly.`;
    }
  },
};

/** O nome de cada tipo de erro na lista dos que se repetem, igual para os dois treinadores. */
export const HABIT_NAMES: Record<FactKind, { name: string; advice: string }> = {
  "missed-mate": { name: "Missing a checkmate", advice: "When the other king is short of squares, look at every check first." },
  "allowed-mate": { name: "Letting them checkmate you", advice: "Before you move, look at every check they could give next." },
  "loose-piece": { name: "Leaving pieces for free", advice: "Before you move, find each piece of yours that nothing defends." },
  "bad-trade": { name: "Trades that lose value", advice: "Add up what you give and what you get before you take." },
  fork: { name: "Walking into forks", advice: "Look for squares where one enemy piece could hit two of yours." },
  "lost-material": { name: "Missing their best reply", advice: "Before you move, look at each check and capture they'd have next." },
  "missed-material": { name: "Not taking what's free", advice: "Start each turn by looking at every piece you can take." },
  "worse-position": { name: "Quiet moves that hurt", advice: "Ask what the other side wants, and whether your move stops it." },
};

export const COACHES: readonly Coach[] = [MABEL, GUS];

import type { Fact, FactKind, PieceName } from "./facts";
import type { MoveIdea } from "./hints";
import type { Thought } from "./notebook";

type CoachId = "mabel" | "gus" | "fun" | "boost";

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
  training: TrainingVoice;
}

/** O que ele diz numa partida-treino. */
interface TrainingVoice {
  greeting: string;
  /** Antes de explicar o erro que parou a partida. */
  stop: string;
  /** A pessoa passou num teste do ponto fraco dela. */
  passed: string;
  /** Achou um lance bom depois de voltar, ou quis manter o seu. */
  fixed: string;
  kept: string;
  /** Resposta ao que a pessoa disse que estava pensando. */
  thought: Record<Thought, string>;
  /** O mesmo, quando o erro foi deixar passar uma chance, e não cair em algo. */
  missedThought: Record<Thought, string>;
  /** Por que ele fez o lance dele. Fala das peças da pessoa como "your". */
  plan: (idea: MoveIdea) => string;
  /** No fim: sem nenhuma parada, ou com o que levar dali. */
  clean: string;
  goodbye: string;
}

const inMoves = (count: number) => (count === 1 ? "in one move" : `in ${count} moves`);
const both = ([first, second]: readonly [PieceName, PieceName]) =>
  first === second ? `two ${first}s` : `your ${first} and your ${second}`;

/** Gentil e sem termos técnicos. */
const MABEL: Coach = {
  id: "mabel",
  name: "Patient Coach",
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
        if (fact.recapture) return `After ${fact.reply}, you can play ${fact.recapture} for an even trade. Look at where your piece ends up. Could it do more from another square?`;
        return fact.reply
          ? `After ${fact.reply} the game gets harder for you. What could they do next, and how would you stop it?`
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
  training: {
    greeting: "Let's play. If something slips, I'll stop us and we'll take it back together.",
    stop: "Let's pause here.",
    passed: "I was hoping to catch you there, and you saw it coming. Well done!",
    fixed: "That's much better. Let's go on from here.",
    kept: "All right, we'll play your move. Let's see what happens.",
    thought: {
      unseen: "That happens to everyone. Before you let go of a piece, play their next move in your head first.",
      misjudged: "Good, you did see it. Next time, look one move further before you decide it's fine.",
      plan: "Having a plan is good! Just ask first if they have something more urgent.",
      rushed: "We have no clock here. Take a breath, look at the whole board, then move.",
    },
    missedThought: {
      unseen: "Chances are easy to walk past. At the start of your turn, look at every check and every piece you can take.",
      misjudged: "Good, you noticed it! Next time, play it out in your head and count what you'd have at the end.",
      plan: "Plans can wait one move. When something is there for the taking, look at that first.",
      rushed: "We have no clock here. When it's your turn, stop and ask: is there a gift on the board?",
    },
    plan: (idea) => {
      switch (idea.kind) {
        case "mate":
          return "That was checkmate.";
        case "check":
          return "I checked your king, so you have to answer that first.";
        case "capture":
          return idea.free
            ? `I took your ${idea.taken}, because nobody was looking after it.`
            : `I took your ${idea.taken}. You may be able to take back, so have a look.`;
        case "promote":
          return "My pawn made it to the end, so it became a stronger piece.";
        case "castle":
          return "I wanted my king somewhere safe.";
        case "rescue":
          return `My ${idea.piece} was in danger, so I moved it.`;
        case "threat":
          return `I'm looking at your ${idea.target} now. Is it safe?`;
        case "develop":
          return `I brought a new ${idea.piece} into the game.`;
        case "improve":
          return `I think my ${idea.piece} does more from there. No tricks that I know of.`;
      }
    },
    clean: "I didn't have to stop you once. Lovely game!",
    goodbye: "Good work today. These positions will come back another day, to see if they stuck.",
  },
};

/** Veterano de clube: resmunga do lance, nunca da pessoa, e usa os termos do xadrez. */
const GUS: Coach = {
  id: "gus",
  name: "Grumpy Coach",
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
        if (fact.recapture) return `Count it out. ${fact.reply} ${fact.recapture} trades equal material. Now count the useful squares your piece has left. Was the trade worth it?`;
        return fact.reply
          ? `${fact.reply} gives them the better version of this position. Ask what their best plan is, then make it harder.`
          : "That move makes their job easier. Ask what their best plan is, then make it harder.";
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
  training: {
    greeting: "Sit down. I play, you play, and when you blunder, I stop the game.",
    stop: "Stop. Hands off the pieces.",
    passed: "Hm. I set that one up for you, and you didn't fall for it. Annoying.",
    fixed: "There it is. Play on.",
    kept: "Stubborn. Fine. Show me I'm wrong.",
    thought: {
      unseen: "Then that's the job. After every move you want to play, find their most forcing reply. Then play it, or don't.",
      misjudged: "You saw it and stopped calculating too soon. Go on until the captures and checks run out.",
      plan: "Plans are fine. Tactics come first. Check their threats, then get back to your plan.",
      rushed: "No clock, no rush. Sit on your hands if you have to. I do.",
    },
    missedThought: {
      unseen: "Then look for it. Every turn: checks first, then captures. Even the ugly ones.",
      misjudged: "You had it and let go. If a capture looks risky, calculate it. Don't guess.",
      plan: "Your plan was worse than what was on the board. Tactics first, plans second.",
      rushed: "You found a move. Now sit on your hands and find a better one.",
    },
    plan: (idea) => {
      switch (idea.kind) {
        case "mate":
          return "Checkmate. That was the plan.";
        case "check":
          return "Check. A forcing move. You answer me now.";
        case "capture":
          return idea.free
            ? `Your ${idea.taken} was hanging. I don't leave free material on the board.`
            : `I took your ${idea.taken}. There's a recapture somewhere. Find it.`;
        case "promote":
          return "Passed pawn, promoted. That's why you stop them early.";
        case "castle":
          return "King safety. I practice what I preach.";
        case "rescue":
          return `My ${idea.piece} was under attack. I noticed. It's a good habit.`;
        case "threat":
          return `I'm hitting your ${idea.target}. What are you going to do about it?`;
        case "develop":
          return `Developing my ${idea.piece}. Pieces first, heroics later.`;
        case "improve":
          return `Better square for the ${idea.piece}. Nothing fancy. That I know of.`;
      }
    },
    clean: "Not one stop. I had a whole speech ready.",
    goodbye: "That'll do. You'll see those positions again, when you've forgotten the answers.",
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
  "worse-position": { name: "Positional slips", advice: "Ask what the other side wants, and whether your move stops it." },
};

/** O que o treinador testa em cada tipo de erro, dito pelo lado bom. */
export const SKILL_NAMES: Record<FactKind, string> = {
  "missed-mate": "Spotting checkmate",
  "allowed-mate": "Keeping your king safe",
  "loose-piece": "Looking after your pieces",
  "bad-trade": "Counting before you trade",
  fork: "Seeing forks coming",
  "lost-material": "Seeing their best reply",
  "missed-material": "Taking what's free",
  "worse-position": "Improving your position",
};

/** O que a pessoa responde quando o treinador pergunta o que ela estava pensando. */
export const THOUGHT_NAMES: Record<Thought, { asked: string; told: string }> = {
  unseen: { asked: "I didn't see it", told: "you hadn't seen it" },
  misjudged: { asked: "I saw it, but thought it was fine", told: "you saw it, but thought it was fine" },
  plan: { asked: "I was busy with my plan", told: "you were busy with your own plan" },
  rushed: { asked: "I moved too fast", told: "you moved too fast" },
};


const FUN: Coach = {
  ...MABEL, id: "fun", name: "Playful Coach", style: "Jokes about the position, never about you.",
  greeting: "Your king called. He’d like a roof and three pawns.",
  openingsGreeting: "Let’s get those knights out before they start charging rent.",
  right: "That’s the move! Someone wake up the crowd.",
  wrong: "Plot twist. What can they take if you do that?",
  clean: "No big mistakes. My red pen just filed for unemployment.",
  explain: fact => ({
    "missed-mate": "The curtain was ready to fall!", "allowed-mate": "The king needs an exit plan.",
    "loose-piece": "The gift shop is open.", "bad-trade": "Let’s check that receipt.",
    fork: "Two pieces, one very hungry attacker.", "lost-material": "Time for an inventory check.",
    "missed-material": "Free samples on the board!", "worse-position": "A little trouble in the kingdom."
  })[fact.kind] + " " + MABEL.explain(fact),
  hint: idea => "Detective work! " + MABEL.hint(idea),
  reason: idea => "Case closed. " + MABEL.reason(idea),
  training: { ...MABEL.training, greeting: "I’ve hidden a few banana peels on this board.",
    stop: "Freeze! Let’s rewind the tape.", fixed: "Nice save. We’ll keep that take.",
    passed: "You saw my trap! I want a refund.", clean: "No stops. My whistle stayed in my pocket.",
    goodbye: "Same board next time. Different traps." }
};

const BOOST: Coach = {
  ...MABEL, id: "boost", name: "Motivating Coach", style: "Small goals and encouragement.",
  greeting: "Let’s find one move you’d play differently next time. That’s progress.",
  openingsGreeting: "Try your favorite opening. We’ll build confidence one move at a time.",
  right: "You found it! Remember what tipped you off.",
  wrong: "Take another shot. Start with their biggest threat.",
  clean: "You kept it together all game. Keep that routine.",
  explain: fact => MABEL.explain(fact) + " Try it again from here while the idea is fresh.",
  hint: idea => "One step at a time. " + MABEL.hint(idea),
  reason: idea => "Remember this pattern. " + MABEL.reason(idea),
  training: { ...MABEL.training, greeting: "Let’s catch one threat you usually miss.",
    stop: "Here’s a chance to improve.", fixed: "You made the adjustment. That’s progress.",
    passed: "You spotted the trap on your own!", clean: "You stayed focused from start to finish.",
    goodbye: "Take one idea from this game into the next one." }
};

export const COACHES: readonly Coach[] = [MABEL, FUN, BOOST, GUS];

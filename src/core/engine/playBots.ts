import { LEVELS, type Level, type LevelId } from "./levels";
import type { Sight } from "./sight";

// The original seven IDs retain their rating history, saves and best rewards.
// Play has its own roster so new bots do not change the story or coach ladder.
function bot(id: LevelId, name: string, description: string, base: LevelId = id,
  rating?: number, grip?: number, style?: Sight["instinct"]): Level {
  const template = LEVELS.find(level => level.id === base)!;
  return {
    id, name, description, rating: rating ?? template.rating,
    sight: {
      ...template.sight, grip: grip ?? template.sight.grip,
      instinct: { ...template.sight.instinct, ...style },
    },
  };
}

export const PLAY_BOTS: readonly Level[] = [
  bot("beginner", "Kid Champion", "Loves checks. Look for pieces left behind."),
  bot("penny", "Penny Pinch", "Grabs every pawn she can. Bait her away from her king.", "beginner", 550, .94, { capture: 1.7, pawn: .8 }),
  bot("learner", "Bishop", "Takes loose pieces. Keep yours defended."),
  bot("blitz", "Blitz", "Rushes into checks and brings the queen out early.", "learner", 850, 1.32, { check: 2.6, earlyHeavy: .6 }),
  bot("casual", "Park Master", "Spots simple threats. Try making two at once."),
  bot("professor", "The Professor", "Develops quickly and fights for the center.", "casual", 1150, 1.91, { develop: 1.5, center: 1.1, castle: 2 }),
  bot("club", "Nana", "Plays solid chess. Make her calculate."),
  bot("trapster", "Presto", "Leaves tempting gifts. Check the reply before taking one."),
  bot("tournament", "Sterling Vance", "Builds small advantages into winning combinations."),
  bot("decimal", "Dex Decimal", "Looks for exchanges and protects loose material.", "tournament", 1750, 4.25, { recapture: 2, rescue: 1.5, exposed: -1.4 }),
  bot("expert", "Sylvie Sol", "Rarely slips. Bring your best endgame."),
  bot("fortuna", "Fortuna Bell", "Keeps the pressure on with forcing moves.", "expert", 2050, 6.7, { check: 1.9, retreat: -.85, capture: 1.35 }),
];

export function suggestedBot(rating: number) {
  return PLAY_BOTS.filter(bot => bot.id !== "trapster").reduce((best, bot) =>
    Math.abs(bot.rating - rating) < Math.abs(best.rating - rating) ? bot : best);
}

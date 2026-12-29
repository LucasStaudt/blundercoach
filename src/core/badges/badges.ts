import { PLAY_BOTS } from "../engine/playBots";
import { LEVELS } from "../engine/levels";
import type { Progress, RatedGame } from "../progress/progress";
import { ratingsOf } from "../progress/ratings";
import { allWins, chapterOfDuel, cleared, DIFFICULTIES } from "../road/road";
import { owns, SETS, type SetId } from "../skins/skins";
import { FACT_KINDS } from "../coach/facts";
import { FAMOUS } from "../tactics/famous";
import type { DuelId } from "../chess/duel";

export type BadgeId =
  | "localHero" | "worldTraveler" | "nationalChampion" | "nationalMaster" | "grandmaster" | "bestPlayer"
  | "oldMasters" | "planetSaver" | "tripleCrown" | "lastTable" | "offScript" | "nightmare"
  | "firstWin" | "spotless" | "fullJar" | "giantSlayer" | "onARoll" | "trapSpotter"
  | "ghostHunter" | "sharpEyes" | "opera" | "museum" | "highFive" | "dailyHabit"
  | "secondChance" | "blunderer" | "byTheBook" | "homework" | "fireproof" | "allWeather"
  | "regular" | "coatHook" | "oneYear" | "allRounder" | "century" | "collector";

/** Quanto falta para um badge, contado em algo que a pessoa reconhece. */
interface Goal {
  have: number;
  need: number;
}

export interface Badge {
  id: BadgeId;
  name: string;
  /** Uma frase com a graça do badge. */
  text: string;
  /** Como ganhar, em uma ordem direta. */
  how: string;
  /** Onde ir para ganhar. */
  href: string;
  /** O conjunto de peças que vem junto. A regra é a dele, para os dois nunca discordarem. */
  set?: SetId;
  goal: (progress: Progress) => Goal;
}

export interface BadgeGroup {
  id: "road" | "play" | "tactics" | "coach" | "time";
  name: string;
  badges: readonly Badge[];
}

const once = (done: boolean): Goal => ({ have: done ? 1 : 0, need: 1 });
const won = (...ids: DuelId[]) => ({ road }: Progress): Goal => {
  const wins = allWins(road);
  return { have: ids.filter((id) => wins.has(id)).length, need: ids.length };
};
const withSet = (set: SetId) => ({ set, goal: SETS.find(({ id }) => id === set)!.goal });
const winsIn = (games: readonly { outcome: string }[]) => games.filter(({ outcome }) => outcome === "win").length;

/** Em quantos dos três lugares da viagem a pessoa já venceu: a cidade, o porto e a neve. */
function placesWon({ road }: Progress) {
  const chapters = new Set([...allWins(road)].map(chapterOfDuel));
  return [1, 2, 3].filter((chapter) => chapters.has(chapter)).length;
}

function longestRun(games: readonly RatedGame[]) {
  let run = 0;
  let longest = 0;
  for (const { outcome } of games) {
    run = outcome === "win" ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  return longest;
}

/** O conjunto do clube já é de todo mundo. */
const PRIZES = SETS.filter(({ id }) => id !== "club");

const GIANT = 200;
/** Compara com o rating de antes da partida, que é o que ficou da anterior. */
function beatGiant(games: readonly RatedGame[]) {
  return games.some(({ level, outcome }, index) => {
    const opponent = PLAY_BOTS.find(({ id }) => id === level)!;
    return index > 0 && outcome === "win" && opponent.rating - games[index - 1].rating >= GIANT;
  });
}

/** Quantos dias se passaram entre o primeiro e o último dia de jogo. */
function daysHere({ badges: { days } }: Progress) {
  return days.length === 0 ? 0 : days.at(-1)! - days[0];
}

/**
 * Os badges, na ordem da página. Uma regra pode olhar algo que diminui, como um histórico que é
 * cortado: quem ganhou fica com o badge guardado.
 */
export const GROUPS: readonly BadgeGroup[] = [
  {
    id: "road",
    name: "Road To GM",
    badges: [
      {
        id: "localHero",
        name: "Local Hero",
        text: "The whole square knows your name. The fountain is thinking about a statue.",
        how: "Win the three duels in the square",
        href: "/road-to-gm",
        ...withSet("kitties"),
      },
      {
        id: "worldTraveler",
        name: "World Traveler",
        text: "Town, harbor, snow. Your suitcase has seen more boards than most people.",
        how: "Win a duel in your town, by the harbor and in the snow",
        href: "/road-to-gm",
        goal: (progress) => ({ have: placesWon(progress), need: 3 }),
      },
      {
        id: "nationalMaster",
        name: "Fresh Letters",
        text: "National Master. The baker heard first, and now it's on your bread.",
        how: "Earn the NM title",
        href: "/road-to-gm",
        goal: won("penny"),
      },
      {
        id: "nationalChampion",
        name: "National Champion",
        text: "The best in the country. The cup is heavier than it looks.",
        how: "Win the national championship",
        href: "/road-to-gm",
        ...withSet("iron"),
      },
      {
        id: "grandmaster",
        name: "Grandmaster",
        text: "The highest title in chess. This is where the road was going.",
        how: "Earn the GM title",
        href: "/road-to-gm",
        goal: won("fortuna"),
      },
      {
        id: "bestPlayer",
        name: "Best Player",
        text: "Number one in the world. There is nobody left to look up to.",
        how: "Take first place in the world Top 100",
        href: "/road-to-gm",
        goal: won("sylvie"),
      },
      {
        id: "oldMasters",
        name: "Old Masters",
        text: "Three legends came back for one more game each. They'd like a rematch.",
        how: "Beat the three legends",
        href: "/road-to-gm",
        ...withSet("ink"),
      },
      {
        id: "planetSaver",
        name: "Planet Saver",
        text: "They came for Earth. They stayed for the melon.",
        how: "Stop the invasion",
        href: "/road-to-gm",
        ...withSet("invaders"),
      },
      {
        id: "tripleCrown",
        name: "Triple Crown",
        text: "Easy, Medium and Hard. Your head can only wear one at a time.",
        how: "Finish the story on all three difficulties",
        href: "/road-to-gm",
        goal: ({ road }) => ({ have: DIFFICULTIES.filter((mode) => cleared(road, mode)).length, need: 3 }),
      },
      {
        id: "lastTable",
        name: "Last Table Standing",
        text: "Everyone else went home. You were still there when the champion ran out of moves.",
        how: "Survive Sylvie Sol's simul in the square",
        href: "/road-to-gm",
        goal: won("simul"),
      },
      {
        id: "offScript",
        name: "Not in the Notes",
        text: "Victor had a plan for everything except this.",
        how: "Beat Victor once",
        href: "/road-to-gm/nemesis",
        goal: ({ rivals }) => once(winsIn(rivals.rivalry) > 0),
      },
      {
        id: "nightmare",
        name: "Victor's Nightmare",
        text: "He has started a new notebook. The old one was mostly about you.",
        how: "Beat Victor 10 times",
        href: "/road-to-gm/nemesis",
        goal: ({ rivals }) => ({ have: winsIn(rivals.rivalry), need: 10 }),
      },
    ],
  },
  {
    id: "play",
    name: "Play",
    badges: [
      {
        id: "firstWin",
        name: "First Win",
        text: "One small step for a pawn.",
        how: "Win a game in Play",
        href: "/play",
        goal: ({ games, marks }) => once(winsIn(games) > 0 || Object.keys(marks).length > 0),
      },
      {
        id: "spotless",
        name: "Spotless",
        text: "A whole game without a serious mistake. You could eat off this board.",
        how: "Win all 3 pawns in one game",
        href: "/play",
        goal: ({ marks }) => once(Object.values(marks).includes(3)),
      },
      {
        id: "onARoll",
        name: "On a Roll",
        text: "Five wins in a row. Please don't look down.",
        how: "Win 5 rated games in a row",
        href: "/play",
        goal: ({ games }) => ({ have: longestRun(games), need: 5 }),
      },
      {
        id: "giantSlayer",
        name: "Giant Slayer",
        text: "They were bigger. You were paying attention.",
        how: `Beat someone rated ${GIANT} points above you`,
        href: "/play",
        goal: ({ games }) => once(beatGiant(games)),
      },
      {
        id: "trapSpotter",
        name: "Trap Spotter",
        text: "A free queen, a stick and a piece of string. You walked around it.",
        how: "Beat the Trapster",
        href: "/play",
        ...withSet("ghosts"),
      },
      {
        id: "fullJar",
        name: "Full Jar",
        text: "Your first jar of pawns. The lid barely closes.",
        how: `Earn ${LEVELS.length * 3} pawns in Play`,
        href: "/play",
        goal: ({ marks }) => ({
          have: Object.values(marks).reduce<number>((sum, count) => sum + count, 0),
          need: LEVELS.length * 3,
        }),
      },
    ],
  },
  {
    id: "tactics",
    name: "Tactics",
    badges: [
      {
        id: "ghostHunter",
        name: "Ghost Hunter",
        text: "Twenty-five winning moves that were never there. You weren't scared of one.",
        how: "Spot 25 positions with no winning move",
        href: "/tactics",
        goal: ({ tactics }) => ({
          have: tactics.attempts.filter(({ kind, right }) => kind === "ghost" && right).length,
          need: 25,
        }),
      },
      {
        id: "sharpEyes",
        name: "Sharp Eyes",
        text: "A hundred positions solved. You now see forks at dinner.",
        how: "Get 100 positions right without help",
        href: "/tactics",
        goal: ({ tactics }) => ({ have: tactics.attempts.filter(({ right }) => right).length, need: 100 }),
      },
      {
        id: "opera",
        name: "Night at the Opera",
        text: "You finished a famous game yourself. The audience forgot to cough.",
        how: "Win a famous position without help",
        href: "/tactics/famous",
        goal: ({ tactics }) => once(tactics.famous.some(({ best }) => best === "alone")),
      },
      {
        id: "museum",
        name: "Museum Piece",
        text: "Every famous position, won by you. Please don't touch the frames.",
        how: `Win all ${FAMOUS.length} famous positions without help`,
        href: "/tactics/famous",
        goal: ({ tactics }) => ({
          have: tactics.famous.filter(({ best }) => best === "alone").length,
          need: FAMOUS.length,
        }),
      },
      {
        id: "highFive",
        name: "High Five",
        text: "Five positions, five clean answers. Your hand is still up.",
        how: "Get all five right in a Daily Five",
        href: "/tactics/daily",
        goal: ({ badges }) => once(badges.dailies.some(({ right }) => right === 5)),
      },
      {
        id: "dailyHabit",
        name: "Daily Habit",
        text: "Coffee, then five positions. Or the other way around.",
        how: "Finish the Daily Five on 7 different days",
        href: "/tactics/daily",
        goal: ({ badges }) => ({ have: badges.dailies.length, need: 7 }),
      },
    ],
  },
  {
    id: "coach",
    name: "Coach and Powers",
    badges: [
      {
        id: "secondChance",
        name: "Second Chance",
        text: "Ten moves you'd like to have back, and this time you got them right.",
        how: "Fix 10 of your mistakes on the first try",
        href: "/coach",
        goal: ({ coach }) => ({ have: mistakesIn(coach).filter(({ solved }) => solved).length, need: 10 }),
      },
      {
        id: "blunderer",
        name: "Certified Blunderer",
        text: "Fifty mistakes found and looked in the eye. This is how people get good.",
        how: "Let your coach find 50 mistakes",
        href: "/coach",
        goal: ({ coach }) => ({ have: mistakesIn(coach).length, need: 50 }),
      },
      {
        id: "byTheBook",
        name: "By the Book",
        text: "Twenty opening moves by heart. The book is only for show now.",
        how: "Remember 20 opening moves",
        href: "/coach/openings",
        goal: ({ openings }) => ({ have: openings.filter(({ streak }) => streak > 0).length, need: 20 }),
      },
      {
        id: "homework",
        name: "Homework Done",
        text: "Every one of Victor's side quests, solved. He is checking your answers twice.",
        how: `Win all ${FACT_KINDS.length} of Victor's quest badges`,
        href: "/road-to-gm/nemesis",
        goal: ({ rivals }) => ({ have: rivals.badges.length, need: FACT_KINDS.length }),
      },
      {
        id: "fireproof",
        name: "Fireproof",
        text: "The board was on fire, and you won anyway.",
        how: "Win a game in Powers",
        href: "/powers",
        goal: ({ elements }) => once(winsIn(elements.games) > 0),
      },
      {
        id: "allWeather",
        name: "All-Weather Player",
        text: "Lava, waves, rocks and wind. You brought an umbrella.",
        how: "Win 10 games in Powers",
        href: "/powers",
        goal: ({ elements }) => ({ have: winsIn(elements.games), need: 10 }),
      },
    ],
  },
  {
    id: "time",
    name: "Time well spent",
    badges: [
      {
        id: "regular",
        name: "The Regular",
        text: "Seven different days. Nobody asks what you're having anymore.",
        how: "Play on 7 different days",
        href: "/play",
        goal: ({ badges }) => ({ have: badges.days.length, need: 7 }),
      },
      {
        id: "coatHook",
        name: "Your Own Coat Hook",
        text: "Thirty days in, the club put your name on the wall.",
        how: "Play on 30 different days",
        href: "/play",
        goal: ({ badges }) => ({ have: badges.days.length, need: 30 }),
      },
      {
        id: "oneYear",
        name: "1 Year in the Game",
        text: "A whole year since your first move. There is cake, and it has 64 squares.",
        how: "Come back and play a year after your first day",
        href: "/play",
        goal: (progress) => ({ have: daysHere(progress), need: 365 }),
      },
      {
        id: "allRounder",
        name: "All-Rounder",
        text: "A rating in every mode. You have been everywhere on this site.",
        how: "Get a rating in all five modes",
        href: "/profile",
        goal: (progress) => {
          const ratings = Object.values(ratingsOf(progress));
          return { have: ratings.filter((rating) => rating !== null).length, need: ratings.length };
        },
      },
      {
        id: "century",
        name: "Century",
        text: "A hundred rated games. The clock knows your fingerprints.",
        how: "Finish 100 rated games in Play or Powers",
        href: "/play",
        goal: ({ games, elements }) => ({ have: games.length + elements.games.length, need: 100 }),
      },
      {
        id: "collector",
        name: "The Collector",
        text: "Cats, ghosts, knights and visitors, all on one shelf. They get along.",
        how: `Win the ${PRIZES.length} other piece sets`,
        href: "/pieces",
        goal: (progress) => ({ have: PRIZES.filter((set) => owns(progress, set)).length, need: PRIZES.length }),
      },
    ],
  },
];

function mistakesIn({ games }: Progress["coach"]) {
  return games.flatMap(({ mistakes }) => mistakes);
}

export const BADGES: readonly Badge[] = GROUPS.flatMap(({ badges }) => badges);

/** Quem recebeu um conjunto continua com ele se a regra mudar, e o badge acompanha. */
export function isEarned(progress: Progress, { set, goal }: Badge) {
  const { have, need } = goal(progress);
  return have >= need || (set !== undefined && progress.pieces.received.includes(set));
}

/** O badge que vem com um conjunto de peças. */
export const badgeWith = (set: SetId) => BADGES.find((badge) => badge.set === set);

/** O que está mais perto, ou null para quem já tem todos. Quem está começando vê os mais fáceis primeiro. */
export function closest(progress: Progress): Badge | null {
  const EASIEST: readonly BadgeId[] = ["firstWin", "localHero", "fireproof", "regular"];
  const share = (badge: Badge) => {
    const { have, need } = badge.goal(progress);
    return have / need;
  };
  const first = (id: BadgeId) => (EASIEST.includes(id) ? EASIEST.indexOf(id) : EASIEST.length);
  const left = BADGES.filter(({ id }) => progress.badges.earned[id] === undefined);
  return [...left].sort((a, b) => share(b) - share(a) || first(a.id) - first(b.id))[0] ?? null;
}

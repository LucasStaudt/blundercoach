import { DUEL_IDS, type DuelId, type StoryDuelId } from "../chess/duel";
import { ARBITER_LINES_3, FANS_3, PLAYER_LINES_3, RESIDENTS_3, RIVALS_3, VENDOR_LINES_3 } from "./chapters/chapter3";
import { ARBITER_LINES_4, FANS_4, PLAYER_LINES_4, RESIDENTS_4, RIVALS_4, VENDOR_LINES_4 } from "./chapters/chapter4";
import { MASTER_LINES_5, RESIDENTS_5, RIVALS_5, VENDOR_LINES_5 } from "./chapters/chapter5";
import { FRIENDS_6, MASTER_LINES_6, RESIDENTS_6, RIVALS_6, VENDOR_LINES_6 } from "./chapters/chapter6";
import { chairIsKept, KEPT_CHAIR, type Script } from "./chapters/chair";
import { EPILOGUE_LINES } from "./chapters/epilogue";
import type { Lines, RivalLines } from "./chapters/types";
import { VICTOR_AT_THE_PARTY, VICTOR_LINES } from "./chapters/victor";
import type { Look } from "./looks";
import { canPlay, chapterOfDuel, DUELS_PER_CHAPTER, EPILOGUE_CHAPTER, nextDuel, winsIn, type Road } from "./road";
import { roundsPlayed, TOURNAMENTS } from "./tournament";

export type PersonId = StoryDuelId | "victor" | "vendor" | "gwen" | "carl" | "tom" | "kit" | "bea" | "hugo";

interface Person {
  name: string;
  /** Um modelo dos arquivos de public/town, ou uma aparência montada com as mesmas partes do herói. */
  model: string | Look;
  /** Só no mundial. Os outros usam a bandeira da pessoa. */
  country?: string;
}

const PEOPLE: Record<PersonId, Person> = {
  victor: {
    name: "Victor Knell", model: {
      outfit: "shadow", hair: "swept", face: "smirk", eyewear: "none", detail: "plaster",
      build: "slim", skin: "#d29a68", hairColor: "#1d1a1c", eyeColor: "#e08a2c", accent: "#e0452b",
    },
  },
  bishop: { name: "Bishop", model: "bispo" },
  master: { name: "Park Master", model: "velho" },
  vendor: { name: "Market vendor", model: "feirante" },
  kid: { name: "Kid Champion", model: { outfit: "street", hair: "puffs", face: "smirk", eyewear: "none", detail: "hoops", build: "slim", skin: "#74442a", hairColor: "#1d1a1c", eyeColor: "#8a5a2b", accent: "#f2b632" } },
  speed: { name: "Blitz", model: { outfit: "cadet", hair: "messy", face: "fierce", eyewear: "goggles", detail: "plaster", build: "medium", skin: "#e3ab83", hairColor: "#1d1a1c", eyeColor: "#4a86c0", accent: "#e0452b" } },
  theory: { name: "The Professor", model: { outfit: "casual", hair: "swept", face: "calm", eyewear: "square", detail: "none", build: "slim", skin: "#f2c6a0", hairColor: "#aeb4b3", eyeColor: "#3f9d70", accent: "#1b2421" } },
  champion: { name: "Nana", model: { outfit: "royal", hair: "bun", face: "smirk", eyewear: "round", detail: "hoops", build: "medium", skin: "#94592f", hairColor: "#aeb4b3", eyeColor: "#4a2f1c", accent: "#f2b632" } },
  gwen: {
    name: "Gambit Gwen",
    model: { outfit: "punk", hair: "bob", face: "smirk", eyewear: "none", detail: "hoops", build: "slim", skin: "#e3ab83", hairColor: "#3f7fc4", eyeColor: "#4a2f1c", accent: "#1b2421" },
  },
  carl: {
    name: "Castle Carl",
    model: { outfit: "cadet", hair: "buzz", face: "calm", eyewear: "square", detail: "none", build: "broad", skin: "#94592f", hairColor: "#1d1a1c", eyeColor: "#4a2f1c", accent: "#263a5e" },
  },
  tom: {
    name: "Tick-Tock Tom",
    model: { outfit: "casual", hair: "long", face: "calm", eyewear: "none", detail: "none", build: "medium", skin: "#f2c6a0", hairColor: "#aeb4b3", eyeColor: "#76838a", accent: "#f2b632" },
  },
  kit: {
    name: "Copycat Kit",
    model: { outfit: "street", hair: "puffs", face: "bright", eyewear: "round", detail: "freckles", build: "medium", skin: "#b87a4b", hairColor: "#3a2418", eyeColor: "#8a5a2b", accent: "#2fa877" },
  },
  presto: {
    name: "Presto",
    model: { outfit: "shadow", hair: "swept", face: "smirk", eyewear: "none", detail: "none", build: "slim", skin: "#d29a68", hairColor: "#1d1a1c", eyeColor: "#3f9d70", accent: "#e0452b" },
  },
  penny: {
    name: "Penny Pinch",
    model: { outfit: "casual", hair: "bun", face: "calm", eyewear: "square", detail: "none", build: "medium", skin: "#74442a", hairColor: "#1d1a1c", eyeColor: "#4a2f1c", accent: "#2fa877" },
  },
  vance: {
    name: "Sterling Vance",
    model: { outfit: "royal", hair: "messy", face: "smirk", eyewear: "none", detail: "none", build: "broad", skin: "#f2c6a0", hairColor: "#e0b050", eyeColor: "#4a86c0", accent: "#f2b632" },
  },
  decimal: {
    name: "Dex Decimal",
    country: "KE",
    model: { outfit: "cadet", hair: "locs", face: "calm", eyewear: "round", detail: "none", build: "slim", skin: "#553020", hairColor: "#1d1a1c", eyeColor: "#4a2f1c", accent: "#263a5e" },
  },
  fortuna: {
    name: "Fortuna Bell",
    country: "AU",
    model: { outfit: "star", hair: "curls", face: "bright", eyewear: "none", detail: "hoops", build: "broad", skin: "#e3ab83", hairColor: "#b5552a", eyeColor: "#8a5a2b", accent: "#f2b632" },
  },
  sylvie: {
    name: "Sylvie Sol",
    country: "UY",
    model: { outfit: "varsity", hair: "ponytail", face: "calm", eyewear: "none", detail: "freckles", build: "medium", skin: "#b87a4b", hairColor: "#3a2418", eyeColor: "#8a5a2b", accent: "#f4ecd8" },
  },
  bea: {
    name: "Backwards Bea",
    country: "PH",
    model: { outfit: "street", hair: "bob", face: "bright", eyewear: "goggles", detail: "none", build: "medium", skin: "#d29a68", hairColor: "#1d1a1c", eyeColor: "#4a2f1c", accent: "#2fa877" },
  },
  hugo: {
    name: "Hunch Hugo",
    country: "NO",
    model: { outfit: "casual", hair: "beanie", face: "bright", eyewear: "none", detail: "plaster", build: "broad", skin: "#f9dcc4", hairColor: "#6e432a", eyeColor: "#4a86c0", accent: "#e0452b" },
  },
  philidor: { name: "Philidor", model: "philidor" },
  anderssen: { name: "Anderssen", model: "anderssen" },
  morphy: { name: "Morphy", model: "morphy" },
  scout: { name: "Zib", model: "zib" },
  inspector: { name: "Inspector Vorm", model: "vorm" },
  overlord: { name: "The Grand Overlord", model: "soberano" },
};

/** Quem é a pessoa neste capítulo. Depois do final, o Soberano volta a ser o Pete, de cachecol. */
export function personIn(id: PersonId, chapter: number): Person {
  if (id === "victor" && chapter >= 3 && typeof PEOPLE.victor.model !== "string") {
    const champion = chapter >= 5;
    return { name: PEOPLE.victor.name, model: {
      ...PEOPLE.victor.model, hair: champion ? "spiky" : "hood",
      outfit: champion ? "royal" : "shadow", detail: champion ? "hoops" : "plaster",
    } };
  }
  return id === "overlord" && chapter >= EPILOGUE_CHAPTER ? { name: "Pete", model: "pete" } : PEOPLE[id];
}

export interface Talk {
  lines: readonly string[];
  /** Quem diz cada fala, quando não é só a pessoa com quem se conversa. */
  cast?: readonly PersonId[];
  /** O duelo que a pessoa oferece no fim da conversa. */
  challenge?: DuelId;
}

/** O que cada um diz muda conforme a pessoa avança. */
export function talkWith(id: PersonId, road: Road, chapter: number): Talk {
  if ((id === "victor" || id === "overlord") && chairIsKept(road, chapter)) return { ...play(KEPT_CHAIR, road), challenge: "overlord" };
  const event = TOURNAMENTS[chapter];
  // Scores advance the round even on a loss. The cup is only added to won at the end.
  if (event && event.entrants.includes(id) && id !== "victor") {
    const played = roundsPlayed(event,road);
    if (played && played < event.duels.length && !road.won.includes(event.duels[0])) {
      if (event.rounds[played][0].players[1] === id) {
        return {lines:["Your next game is at board one. Ready?"],challenge:event.duels[played]};
      }
      return {lines:["My game is on another board. Check the standings for the pairings."]};
    }
  }
  if (id === "victor" && chapter === 4) {
    if (nextDuel(road) === "fortuna") return {lines:RIVALS_4.fortuna.turn, challenge:"fortuna"};
    if (nextDuel(road) === "sylvie") return {lines:["The world number one is waiting. I'll keep score."]};
  }
  if (id === "victor") {
    const party = TOURNAMENTS[chapter] && winsIn(chapter, road) === DUELS_PER_CHAPTER;
    return { lines: party ? VICTOR_AT_THE_PARTY : VICTOR_LINES[chapter] };
  }
  if (id === "sylvie" && chapter < 4) return simulTalk(road, chapter);
  if (id === "sylvie" && chapter === 4 && nextDuel(road) === id && road.won.includes("simul")) {
    return {
      lines: [
        "You kept the pawn I signed! I played forty boards that day. Today I asked for just one.",
        "When we're done, could you sign the other side for me?",
      ],
      challenge: id,
    };
  }
  return chapter < 3 ? earlyTalk(id, road, chapter) : laterTalk(id, road, chapter);
}

/** A campeã do mundo na praça, antes de ser rival. Ela joga com a cidade inteira ao mesmo tempo. */
function simulTalk(road: Road, chapter: number): Talk {
  const grown = chapter > 1;
  if (!canPlay(road, "simul")) {
    return {
      lines: [
        "Oh. Hi. Sorry, am I on your square? I'm Sylvie. I'm, um, the best player in the world. Sorry.",
        "I'm playing the whole town today, all at once. Win a game against anybody, and I'll find you a chair.",
      ],
    };
  }
  if (chapter === 3 && winsIn(3, road) === DUELS_PER_CHAPTER) {
    return {
      lines: [
        "You won! So you're coming to the world championship. Somebody booked it in your town. Nobody knows who. He kept his hat on.",
        "It's lonely at number one, so please hurry. Fifteen moves while you pack?",
      ],
      challenge: "simul",
    };
  }
  if (road.won.includes("simul")) {
    return {
      lines: grown
        ? ["I told my coach about you. The kid with the pawns. Well, you're not a kid anymore. Sorry. I notice late.", "Fifteen more moves, for old times?"]
        : ["You're the one who was still there! I told my coach. He asked me to repeat it.", "I'm number one, and it's a bit lonely. Come up when you can? Or fifteen more moves, for now?"],
      challenge: "simul",
    };
  }
  return {
    lines: grown
      ? ["Oh, it's you! I play everybody in every town. I say sorry to them, and then I take the next bus.", "You never sat at my table. Just your king and pawns, and fifteen moves against me. Would you like to?"]
      : ["Want to join? Only if you feel like it. I'm playing thirty-nine other people at once, and there's one empty chair.", "You bring your king and your pawns, and I bring everything. Sorry. If you last fifteen moves, I'll sign a pawn for you."],
    challenge: "simul",
  };
}

/** Os capítulos 1 e 2, em que as falas dependem de cada vitória. */
function earlyTalk(id: PersonId, road: Road, chapter: number): Talk {
  const beaten = (duel: DuelId) => road.won.includes(duel);
  const grown = chapter > 1;
  const rounds = winsIn(2, road);
  switch (id) {
    case "kid":
      if (beaten("theory")) {
        return {
          lines: [
            beaten("champion") ? "You won! I told everybody I trained you." : "I came to watch the final! I brought juice. It's for me.",
            "Can I sit there after you? I just want to touch the big board. Or race me.",
          ],
          challenge: "kid",
        };
      }
      return beaten("kid")
        ? {
            lines: [
              ...(grown
                ? ["You got tall. I didn't. I'm saving it for later."]
                : [
                    "I told Bishop every move. He asked me to show him the last one twice.",
                    "Then I beat a fellow in a very tall hat. He asked if I was in charge here. I said mostly.",
                  ]),
              "Rematch? This time I'm not eating a sandwich.",
            ],
            challenge: "kid",
          }
        : {
            lines: ["You said 'Grandmaster' in your sleep. Twice. I saved you the good seat, " + (road.hero?.name || "rookie") + ".", "One pawn to the other side. Winner gets to tell Bishop what happened."],
            challenge: "kid",
          };
    case "bishop":
      if (!beaten("kid") && !beaten("bishop")) {
        return {
          lines: [
            "They call me Bishop because I only think in diagonals.",
            "Three pawns against my bishop. Get one across and I'll join your team.",
          ],
          challenge: "bishop",
        };
      }
      if (beaten("theory")) {
        return {
          lines: [
            beaten("champion") ? "Champion! I clapped the whole time. Diagonally." : "The floor in here is wonderful. I crossed it twice, corner to corner.",
            "Another game with me? No hard feelings.",
          ],
          challenge: "bishop",
        };
      }
      return beaten("bishop")
        ? {
            lines: [
              grown ? "It's the same square as ours! Every town orders it from one catalog. I crossed it twice to be sure." : "I'm still telling people it was the wind.",
              "Another game? No hard feelings.",
            ],
            challenge: "bishop",
          }
        : {
            lines: [
              "She ran all the way here to show me how you won. She played both sides. Somehow she won this time.",
              "I'll bet my bishop against your three pawns. Get one across and I'll join your team.",
            ],
            challenge: "bishop",
          };
    case "master":
      if (grown) return { lines: ARBITER_LINES[rounds], challenge: "master" };
      if (!beaten("bishop") || !beaten("kid")) {
        return {
          lines: [
            "I've sat here every day since before you were born. A fellow called Pete said he'd be back in five minutes.",
            "Beat the Kid Champion and Bishop at the two front tables. Then play me for a seat in the regional tournament.",
          ],
        };
      }
      return beaten("master")
        ? {
            lines: [
              "The table feels bigger without my knights.",
              "One more? I found an old pair in a drawer.",
            ],
            challenge: "master",
          }
        : {
            lines: [
              "You beat Bishop? He's been walking in straight lines all morning. I'm third in this city, so I'll last a bit longer.",
              "Sit down. That's Pete's chair, but he won't mind. He went to get a melon. Five minutes, he said.",
            ],
            challenge: "master",
          };
    case "speed":
      return beaten("speed")
        ? {
            lines: [
              beaten("theory") ? "Lost to you, beat Tom. He used his whole clock. I used his whole clock too." : "I lost, but look how fast I did it.",
              "A friendly one, for no points? I have eleven seconds.",
            ],
            challenge: "speed",
          }
        : {
            lines: [
              "Board one! You're my first round. I've finished four warm-up games and two breakfasts.",
              "My rooks against your bishops and knights. Quick, before I get bored.",
            ],
            challenge: "speed",
          };
    case "theory":
      if (!beaten("speed")) {
        return {
          lines: [
            "I have read four hundred books about the first ten moves.",
            "I'm playing Carl. He will castle on move four, and I will be on page nine.",
          ],
        };
      }
      return beaten("theory")
        ? {
            lines: [
              beaten("champion") ? "Third place. I have started writing a book about it." : "I looked it up. You weren't supposed to win.",
              "A friendly game, for no points? I bought a new book.",
            ],
            challenge: "theory",
          }
        : {
            lines: [
              "You beat Blitz? My notes say that's possible, on page 212. So we both have one point.",
              "My queen against your rooks. I know exactly what to do for ten moves. After that, we'll both find out.",
            ],
            challenge: "theory",
          };
    case "champion":
      if (!beaten("theory")) {
        return {
          lines: [
            "Don't mind me, dear. I'm just knitting.",
            beaten("speed")
              ? "I won my game before the first row was done. You're playing the Professor? Ask him what happens after move ten."
              : "Your board is the big one in the middle. Blitz is waiting. Not very patiently.",
          ],
        };
      }
      return beaten("champion")
        ? {
            lines: ["I'm knitting you a champion's scarf. It got a bit long. Like our game.", "A friendly one, dear? The kettle's still on."],
            challenge: "champion",
          }
        : {
            lines: [
              "Two points each, so this is the final! My tenth, dear. I won the last nine.",
              "A whole game, with all the pieces. Sit up straight, and I'll try to be gentle.",
            ],
            challenge: "champion",
          };
    case "vance":
      if (rounds === DUELS_PER_CHAPTER) {
        return {
          lines: [
            "\"Local Champion Enters Top 100. At the Bottom.\" I wrote that one standing up.",
            "See you at the nationals. I'll bring the autograph. You bring a pen. A good one.",
          ],
        };
      }
      return {
        lines: rounds
          ? ["\"Local player wins a game.\" Page thirty, under the weather.", "Win this whole tournament, and you'd be on the country's list. At the bottom. I'm at the top. The light is better there."]
          : ["Sterling Vance, number one in the country. You've seen the posters. I put them up myself.", "Autographs are for the country's top 100. You're not on the list. I checked twice. It was a slow morning."],
      };
    case "gwen":
    case "carl":
    case "tom":
    case "kit":
      return { lines: PLAYER_LINES[id][rounds] };
    case "vendor":
      return { lines: [vendorLine(road)] };
    default:
      throw new Error(`${id} ainda não apareceu na história.`);
  }
}

/** A vendedora sabe de tudo e indica o próximo passo. */
function vendorLine(road: Road) {
  switch (nextDuel(road)) {
    case "kid":
      return "The Kid Champion plays at the west table. She pays in chocolate coins. A man once paid my mother with a glowing button.";
    case "bishop":
      return "You're on the city's Top 100! Near the bottom, but it's a nice bottom. Bishop plays at the east table. He walks home diagonally.";
    case "master":
      return "The Park Master hasn't left that table since breakfast. I'm not sure which breakfast.";
    case "speed":
      return "The stand folds. The melons don't. A fellow in a very tall hat bought six on the bus. The tournament's at the chess club, under the rook banner, on the west side.";
    case "theory":
      return "One win already? The whole street heard it. Well, Blitz told the whole street. Back to the club with you, round two is waiting.";
    case "champion":
      return "The final, against Nana! Sweet lady. Nobody has beaten her since I opened this stand.";
    default:
      return "Our regional champion! You get the good melons now.";
  }
}

/** O árbitro explica a rodada. Uma fala por rodada terminada. */
const ARBITER_LINES: readonly Lines[] = [
  [
    "I'm the arbiter today. Forty years telling people to be quiet, and now I get a badge for it.",
    "Eight players, three rounds. A win is one point, a draw is half. You play at board one.",
    "Rule seven: wobbly tables get a replay. All mine wobble. Warm up? I found two old knights in a drawer.",
  ],
  [
    "One point! Round two is on the wall: you play the Professor, at board one.",
    "Winners meet winners. That's how it works, and that's why it gets harder. Warm up against my knights?",
  ],
  [
    "Two out of two. Only Nana has the same. Board one, the final. No pressure. Everybody is looking.",
    "Need to calm down first? My knights are free.",
  ],
  [
    "Three out of three! I had to look up how to write that.",
    "I always knew it. I told Bishop, he told nobody. One more against my knights, champion?",
  ],
];

/** O que os outros inscritos dizem depois de zero, uma, duas e três rodadas. */
const PLAYER_LINES: Record<"gwen" | "carl" | "tom" | "kit", readonly Lines[]> = {
  gwen: [
    ["I gave up a pawn on move two. For the attack!", "What attack? Wait for it."],
    ["Half a point. I gave Tom a knight, and he took an hour to say thanks.", "Now I have Nana. I'm going to sacrifice something. Maybe everything."],
    ["Nana took all my gifts and gave me a cookie.", "Two more gifts and I had her."],
    ["Fourth place! I only had three pieces left, but they were in great spots."],
  ],
  carl: [
    ["I castle on move four. Every game. It's safe in there.", "What do I do after castling? Nobody ever asked me that before."],
    ["I castled and I lost. But my king was very comfortable.", "Next I play Kit. I hope Kit castles too."],
    ["Kit castled when I castled. We agreed on a draw. And on lunch.", "If you play Nana, castle. That's all I know, but I know it well."],
    ["Last place, and the safest king in the building."],
  ],
  tom: [
    ["Shh. I'm thinking about my first move.", "No, the game started a while ago."],
    ["I found a brilliant move! My clock had already found zero.", "Gwen called it a draw. She's nice. Dangerous, but nice."],
    ["I lost to Blitz. He made forty moves while I was choosing a chair.", "Don't rush in the final. Look at what your rival wants before you move."],
    ["Is it over? I was about to do something."],
  ],
  kit: [
    ["I do whatever the other player does. It's a strategy!", "Is it a strategy? Tell me yours and I'll copy that."],
    ["I copied Nana for ten moves. Then she gave checkmate, and I couldn't copy that one.", "She knitted during the game. I'm learning to knit."],
    ["Carl and I made the same moves and got the same half point. Beautiful.", "I'm watching your game next. For no reason."],
    ["I'm going to copy you next year. Same moves, same trophy.", "Nice hair, by the way. Where did you get it cut?"],
  ],
};

/** Os textos dos capítulos 3 a 6, que seguem todos o mesmo formato. */
interface ChapterTalk {
  rivals: Partial<Record<PersonId, RivalLines>>;
  /** Os figurantes do torneio, depois de cada rodada. */
  players?: Partial<Record<PersonId, readonly Lines[]>>;
  residents: Partial<Record<PersonId, Lines>>;
  /** Quem veio assistir à final e viu a pessoa ser campeã. */
  fans?: Partial<Record<PersonId, Lines>>;
  /** O Mestre da Praça depende de quantos duelos do capítulo já foram vencidos. */
  master: readonly Lines[];
  vendor: Partial<Record<DuelId, string>>;
}

const LATER: Partial<Record<number, ChapterTalk>> = {
  3: { rivals: RIVALS_3, players: PLAYER_LINES_3, residents: RESIDENTS_3, fans: FANS_3, master: ARBITER_LINES_3, vendor: VENDOR_LINES_3 },
  4: { rivals: RIVALS_4, players: PLAYER_LINES_4, residents: RESIDENTS_4, fans: FANS_4, master: ARBITER_LINES_4, vendor: VENDOR_LINES_4 },
  5: {
    rivals: RIVALS_5,
    residents: RESIDENTS_5,
    master: MASTER_LINES_5,
    vendor: VENDOR_LINES_5,
  },
  6: {
    rivals: RIVALS_6,
    residents: { ...RESIDENTS_6, ...FRIENDS_6 },
    master: [MASTER_LINES_6.scout, MASTER_LINES_6.inspector, MASTER_LINES_6.overlord],
    vendor: VENDOR_LINES_6,
  },
};
const INVASION = 6;

function laterTalk(id: PersonId, road: Road, chapter: number): Talk {
  const texts = LATER[chapter];
  const lines = texts ? laterLines(id, road, chapter, texts) : EPILOGUE_LINES[id];
  if (!lines) throw new Error(`${id} não tem fala no capítulo ${chapter}.`);
  return { lines: lines.map((line) => fillIn(line, road)), challenge: rematch(id, road, chapter) };
}

/** Uma cena, com o nome da pessoa nas falas que pedem. */
export function play(script: Script, road: Road): Talk {
  return { lines: script.map(([, line]) => fillIn(line, road)), cast: script.map(([who]) => who) };
}

/** Põe o nome e o país da pessoa nas falas que pedem. */
function fillIn(line: string, { hero }: Road) {
  const country = hero?.country ? new Intl.DisplayNames(["en"], { type: "region" }).of(hero.country) : undefined;
  return line.replace("{name}", hero?.name || "rookie").replace("{country}", country ?? "Nation");
}

function laterLines(id: PersonId, road: Road, chapter: number, texts: ChapterTalk): Lines | undefined {
  const wins = winsIn(chapter, road);
  const rival = texts.rivals[id];
  if (rival && isDuel(id)) {
    if (road.won.includes(id)) return rival.after?.[wins];
    return nextDuel(road) === id ? rival.turn : rival.before?.[wins];
  }
  if (id === "master") return texts.master[wins];
  if (id === "vendor") {
    if (wins === DUELS_PER_CHAPTER && chapter === 3) return ["I packed the trophy between two bags of frozen melons. It should be safe on the flight home."];
    if (wins === DUELS_PER_CHAPTER && chapter === 4) return ["World champion! A melon for you, on the house. The Professor kept my mother's button for one more night. He has a big old book to finish."];
    const line = texts.vendor[nextDuel(road)!];
    return line ? [line] : undefined;
  }
  const cheer = wins === DUELS_PER_CHAPTER ? texts.fans?.[id] : undefined;
  return cheer ?? texts.players?.[id]?.[wins] ?? texts.residents[id];
}

/** Quem a pessoa já venceu aceita revanche. Na invasão, só os rivais do capítulo e quem ficou de guarda. */
function rematch(id: PersonId, road: Road, chapter: number): DuelId | undefined {
  if (!isDuel(id)) return undefined;
  const beaten = road.won.includes(id);
  if (!beaten) return nextDuel(road) === id ? id : undefined;
  if (chapter !== INVASION) return id;
  const invites = chapterOfDuel(id) === INVASION || GUARDS.includes(id);
  return invites ? id : undefined;
}

const GUARDS: readonly PersonId[] = ["bishop", "kid", "speed"];

function isDuel(id: PersonId): id is StoryDuelId {
  return (DUEL_IDS as readonly PersonId[]).includes(id);
}

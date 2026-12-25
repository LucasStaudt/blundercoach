import type { DuelId } from "../chess/duel";
import type { Look } from "./looks";
import { BOARDS, type Cell, type PlaceId } from "./map";
import { chapterOf, nextDuel, type Road } from "./road";
import { ROUNDS, roundsPlayed, type EntrantId } from "./tournament";

type PlayerId = Exclude<EntrantId, "you">;
export type PersonId = "bishop" | "master" | "vendor" | "kid" | PlayerId;

interface Person {
  name: string;
  /** Um modelo dos arquivos de public/town, ou um personagem montado com as mesmas partes do herói. */
  model: string | { look: Look; age: "kid" | "teen" };
}

/** Uma pessoa no lugar em que ela está agora. */
export interface Resident {
  id: PersonId;
  cell: Cell;
  facing: "north" | "south" | "east" | "west";
}

const PEOPLE: Record<PersonId, Person> = {
  bishop: { name: "Bishop", model: "bispo" },
  master: { name: "Park Master", model: "velho" },
  vendor: { name: "Market vendor", model: "feirante" },
  kid: { name: "Kid Champion", model: "menina" },
  speed: { name: "Blitz", model: "ligeiro" },
  theory: { name: "The Professor", model: "professor" },
  champion: { name: "Nana", model: "campea" },
  gwen: {
    name: "Gambit Gwen",
    model: {
      age: "teen",
      look: { outfit: "punk", hair: "bob", face: "smirk", eyewear: "none", detail: "hoops", build: "slim", skin: "#e3ab83", hairColor: "#3f7fc4", eyeColor: "#4a2f1c", accent: "#1b2421" },
    },
  },
  carl: {
    name: "Castle Carl",
    model: {
      age: "teen",
      look: { outfit: "cadet", hair: "buzz", face: "calm", eyewear: "square", detail: "none", build: "broad", skin: "#94592f", hairColor: "#1d1a1c", eyeColor: "#4a2f1c", accent: "#263a5e" },
    },
  },
  tom: {
    name: "Tick-Tock Tom",
    model: {
      age: "teen",
      look: { outfit: "casual", hair: "long", face: "calm", eyewear: "none", detail: "none", build: "medium", skin: "#f2c6a0", hairColor: "#aeb4b3", eyeColor: "#76838a", accent: "#f2b632" },
    },
  },
  kit: {
    name: "Copycat Kit",
    model: {
      age: "kid",
      look: { outfit: "street", hair: "puffs", face: "bright", eyewear: "round", detail: "freckles", build: "medium", skin: "#b87a4b", hairColor: "#3a2418", eyeColor: "#8a5a2b", accent: "#2fa877" },
    },
  },
};

const TOWNSPEOPLE: readonly Resident[] = [
  { id: "bishop", cell: [19, 8], facing: "south" },
  { id: "master", cell: [11, 10], facing: "west" },
  { id: "vendor", cell: [21, 10], facing: "south" },
  { id: "kid", cell: [12, 15], facing: "north" },
];
/** No dia do torneio, o Mestre da Praça é o árbitro. */
const ARBITER: Resident = { id: "master", cell: [11, 2], facing: "south" };
/** Na final, a praça vem assistir. */
const AUDIENCE: readonly Resident[] = [
  { id: "kid", cell: [5, 3], facing: "east" },
  { id: "bishop", cell: [12, 4], facing: "west" },
];
const FINAL = ROUNDS.length - 1;

/** Quem está em cada lugar. No salão, cada um vai para a mesa da rodada, e o lugar da pessoa fica vazio. */
export function peopleIn(place: PlaceId, road: Road): Resident[] {
  const guests = [...(chapterOf(road) < 2 ? [] : [ARBITER]), ...(roundsPlayed(road) < FINAL ? [] : AUDIENCE)];
  if (place === "town") return TOWNSPEOPLE.filter(({ id }) => !guests.some((guest) => guest.id === id));
  // Depois da final, todos ficam onde terminaram.
  const round = ROUNDS[Math.min(roundsPlayed(road), FINAL)];
  const seated = round.flatMap(({ players }, board) =>
    players.map((id, side): Resident | null =>
      id === "you"
        ? null
        : { id, cell: [BOARDS[board][0] + (side ? 1 : -1), BOARDS[board][1]], facing: side ? "west" : "east" },
    ),
  );
  return [...guests, ...seated.filter((resident) => resident !== null)];
}

export interface Talk {
  lines: readonly string[];
  /** O duelo que a pessoa oferece no fim da conversa. */
  challenge?: DuelId;
}

export function personNamed(id: PersonId): Person {
  return PEOPLE[id];
}

/** O que cada um diz muda conforme a pessoa avança. */
export function talkWith(id: PersonId, road: Road): Talk {
  const beaten = (duel: DuelId) => road.won.includes(duel);
  const grown = chapterOf(road) > 1;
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
              grown ? "You got tall. I didn't. I'm saving it for later." : "I let you win. Everybody saw it.",
              "Rematch? This time I'm not eating a sandwich.",
            ],
            challenge: "kid",
          }
        : {
            lines: ["I beat five grown-ups today. One of them said he was sleepy.", "Race you! Three pawns each, and the first one across wins."],
            challenge: "kid",
          };
    case "bishop":
      if (!beaten("kid")) {
        return {
          lines: [
            "They call me Bishop because I only think in diagonals.",
            "You look new. Win a pawn race against the Kid Champion and we'll talk. She's down the path, south of the square.",
          ],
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
        ? { lines: ["I'm still telling people it was the wind.", "Another game? No hard feelings."], challenge: "bishop" }
        : {
            lines: [
              "So you're the one who made the Kid Champion cry. Over there, diagonally, I could hear it.",
              "I take one bishop, you take three pawns. Get one across, and I join your team.",
            ],
            challenge: "bishop",
          };
    case "master":
      if (grown) return { lines: ARBITER_LINES[roundsPlayed(road)], challenge: "master" };
      if (!beaten("bishop")) {
        return {
          lines: [
            "I've played at this table every day since before you were born.",
            "Pawns are slow, but no other piece can turn into something else. Come back when you have more than pawns.",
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
              "You beat Bishop? He's been walking in straight lines all morning. Poor man.",
              "Sit down. Your bishops against my knights. I've been saving them for someone who doesn't take moves back.",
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
    case "gwen":
    case "carl":
    case "tom":
    case "kit":
      return { lines: PLAYER_LINES[id][roundsPlayed(road)] };
    case "vendor":
      return { lines: [vendorLine(road)] };
  }
}

/** A vendedora sabe de tudo e indica o próximo passo. */
function vendorLine(road: Road) {
  switch (nextDuel(road)) {
    case "kid":
      return "Looking for a game? The Kid Champion is down the path, by the white fence. She pays me in chocolate coins, so she must win a lot.";
    case "bishop":
      return "Bishop is right behind me, by the big house. He buys one melon a day and always walks home the long way. Diagonally.";
    case "master":
      return "The Park Master hasn't left that table since breakfast. I'm not sure which breakfast.";
    case "speed":
      return "You beat the Park Master, so melon's on me! One slice. The tournament is in the chess club, the yellow house on the west side. Just walk in.";
    case "theory":
      return "One win already? The whole street heard it. Well, Blitz told the whole street. Back to the club with you, round two is waiting.";
    case "champion":
      return "The final, against Nana! Sweet lady. Nobody has beaten her since I opened this stand.";
    case null:
      return "Our regional champion! Free melon for life. One life, one melon.";
  }
}

/** O árbitro explica a rodada. Uma fala por rodada terminada. */
const ARBITER_LINES: readonly (readonly string[])[] = [
  [
    "I'm the arbiter today. Forty years telling people to be quiet, and now I get a badge for it.",
    "Eight players, three rounds. A win is one point, a draw is half. You play at board one.",
    "Rule seven: wobbly tables get a replay. All my tables wobble. Want to warm up against my knights first?",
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
const PLAYER_LINES: Record<Exclude<PlayerId, "speed" | "theory" | "champion">, readonly (readonly string[])[]> = {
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

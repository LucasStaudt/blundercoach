// O Victor muda em cada capítulo: do cartão de "runner-up" até a cadeira guardada no fim.
import type { Lines } from "./types";

/** Antes do torneio de cada capítulo. O 7 é depois do final. */
export const VICTOR_LINES: Readonly<Record<number, Lines>> = {
  1: [
    "Victor Knell. Future champion. I've got two business cards. One says 'runner-up' just in case.",
    "One game, full armies. Bring all your pieces. I'll give most of them back.",
  ],
  2: [
    "I cleared a space for trophies. My mother filled it with school photos.",
    "I circled my worst move on the score sheet. See if you can punish it.",
  ],
  3: [
    "I made it through qualifying. They gave me a ticket too. Guess who had the window seat.",
    "The hood isn't mysterious. It's cold. Sit down before my knights freeze.",
  ],
  4: [
    "My last norm came through. I asked for two nameplates.",
    "One for board one. The other is for our old table in the square.",
  ],
  5: [
    "World champion. I heard the applause from the street. My hands may have joined in. I've spoken to them.",
    "I bought this coat for my own ceremony. It would be a shame not to wear it. One game?",
  ],
  6: [
    "They asked me who plays for Earth. I had my card out. The good one. Then I gave them your name.",
    "Don't make it weird. I can't be the nemesis of somebody who lost the planet. Want to warm up?",
  ],
  7: [
    "I threw the 'runner-up' card in the fountain. The new one says 'rival.' It turns out you can't do that job alone.",
    "I saved you a chair. Full armies? I'll give most of them back.",
  ],
};

/** Na festa depois de cada torneio. */
export const VICTOR_AT_THE_PARTY: Lines = [
  "I'm not here for the party. I'm here for the melon. The party is just standing around it.",
  "Now that you've got nothing to do, one game? Full armies. The trophy can watch.",
];

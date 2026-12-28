// O Victor muda em cada capítulo: do cartão de "runner-up" até a cadeira guardada no fim.
import type { Lines } from "./types";

/** Antes do torneio de cada capítulo. O 7 é depois do final. */
export const VICTOR_LINES: Readonly<Record<number, Lines>> = {
  1: [
    "Victor Knell. Future champion. I've got two business cards. One says 'runner-up' just in case.",
    "One game, full armies. Bring all your pieces. I'll give most of them back.",
  ],
  2: [
    "I'd be in this tournament, but the form had no box for \"nemesis.\" I was still drawing one when the desk closed.",
    "So I'm free all day. One game, full armies. You bring the sunscreen.",
  ],
  3: [
    "Five clubs offered to host this. Guess who went to the other four first.",
    "The hood isn't mysterious. It's cold. Sit down before my knights freeze.",
  ],
  4: [
    "I'm first reserve for the world championship. If anybody gets sick, I'm in. How are you feeling? Any cough?",
    "Fine. Then I'll have to beat you out here, where nobody hands out a trophy.",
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

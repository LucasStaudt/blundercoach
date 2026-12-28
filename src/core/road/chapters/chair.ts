// O Victor guarda a cadeira da pessoa antes do último duelo. Quem escolheu esta cena foi a Anne, em 27/12/2026.
import type { Cell } from "../map";
import type { PersonId } from "../people";
import { nextDuel, type Road } from "../road";
import { RIVALS_6 } from "./chapter6";

/** Uma cena com mais de uma pessoa: quem fala e o que diz. */
export type Script = readonly (readonly [who: PersonId, line: string])[];

/** A cadeira em frente ao Soberano, na mesa do Mestre. */
export const CHAIR: Cell = [11, 10];

/** Entre a vitória sobre o Inspetor e o último duelo. */
export const chairIsKept = (road: Road, chapter: number) => chapter === 6 && nextDuel(road) === "overlord";

/** Logo depois do Inspetor, uma vez só. O Victor chega correndo na primeira fala dele. */
export const EMPTY_CHAIR: Script = [
  ["inspector", "Attention, please. I stamped your permit, so now I have to read you the back of it. I'm sorry. I only write them."],
  ["inspector", "\"An empty chair gives up the table. And the square. And the planet, since it's attached.\" You have one minute. Fifty-nine seconds."],
  ["overlord", "Don't bother counting, Inspector. Nobody ever comes back to that chair."],
  ["victor", "This seat's taken!"],
  ["inspector", "Sir, are you the champion of Earth?"],
  ["victor", "I'm the runner-up. Look, I've got a card."],
  ["inspector", "Oh, that's a very good card. The runner-up may keep the chair warm. He may not touch the pieces."],
  ["victor", "{name}! No rush. No, wait. Rush. He's looking at me."],
];

/** Na mesa. Quando o Soberano começa a falar, o Victor já levantou e a pessoa sentou. */
export const KEPT_CHAIR: Script = [
  ["victor", "You made it. Eleven seconds to spare. I wasn't worried. This is just how I sit."],
  ["victor", "I found a great first move, by the way. I kept my hands in my pockets so I wouldn't play it."],
  ["victor", "It's your chair. I was only keeping it warm. If anybody asks, it was cold."],
  ...RIVALS_6.overlord.turn.map((line) => ["overlord", line] as const),
];

/** Depois de uma derrota, antes da fala do Soberano. */
export const KEPT_AGAIN = "You got up, so I sat down. That's the whole job. Here. It's still warm.";

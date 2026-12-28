import { allWins } from "../road/road";
import type { Progress } from "../progress/progress";
import { isTime } from "../progress/limits";
import { levelOf } from "../progress/level";

export type SetId = "club" | "pixels" | "kitties" | "origami" | "ghosts" | "iron" | "ink" | "invaders";

/** Quanto falta para um conjunto, contado em algo que a pessoa reconhece. */
interface Goal {
  have: number;
  need: number;
}

export interface PieceSet {
  id: SetId;
  name: string;
  /** Uma frase com a graça do conjunto. */
  text: string;
  /** Como ganhar, em uma ordem direta. */
  how: string;
  /** Onde ir para ganhar. */
  href: "/play" | "/road-to-gm" | "/profile";
  goal: (progress: Earning) => Goal;
}

type Earning = Pick<Progress, "points" | "marks" | "road" | "pieces">;

/** Quantos destes duelos já foram vencidos. */
const duels = (...ids: Progress["road"]["won"][number][]) => ({ road }: Earning): Goal => ({
  have: ids.filter((id) => allWins(road).has(id)).length,
  need: ids.length,
});

/**
 * Os conjuntos, na ordem em que aparecem. Só se ganha jogando. Cada regra olha algo que nunca
 * diminui, então quem já jogava recebe o que merece e juntar dois aparelhos não tira nada.
 */
export const SETS: readonly PieceSet[] = [
  {
    id: "club",
    name: "Club",
    text: "The set that has always been here. Nobody has ever lost a piece of it.",
    how: "Yours from the start",
    href: "/play",
    goal: () => ({ have: 1, need: 1 }),
  },
  {
    id: "pixels",
    name: "High Score",
    text: "Sixteen by sixteen squares each. The bishop had to give up its elbows.",
    how: "Reach level 3",
    href: "/profile",
    goal: ({ points }) => ({ have: levelOf(points).number, need: 3 }),
  },
  {
    id: "kitties",
    name: "House Cats",
    text: "They know the rules. They just don't think the rules are about them.",
    how: "Win the three duels in the square, in Road To GM",
    href: "/road-to-gm",
    goal: duels("kid", "bishop", "master"),
  },
  {
    id: "ghosts",
    name: "Bedsheets",
    text: "Six ordinary pieces hiding under laundry. The Trapster was sure you'd fall for it.",
    how: "Beat the Trapster in Play",
    href: "/play",
    goal: ({ marks }) => ({ have: marks.trapster ? 1 : 0, need: 1 }),
  },
  {
    id: "origami",
    name: "Folded",
    text: "Paper, patience and one very careful rook. Keep away from tea.",
    how: "Win 9 pawns in Play",
    href: "/play",
    goal: ({ marks }) => ({ have: Object.values(marks).reduce<number>((sum, count) => sum + count, 0), need: 9 }),
  },
  {
    id: "iron",
    name: "Iron Guard",
    text: "Sworn to protect the king. Not one of them can turn their head.",
    how: "Win the national championship in Road To GM",
    href: "/road-to-gm",
    goal: duels("presto", "penny", "vance"),
  },
  {
    id: "ink",
    name: "Old Book",
    text: "Cut out of the same pages as the legends. Please don't tell the library.",
    how: "Beat the three legends in Road To GM",
    href: "/road-to-gm",
    goal: duels("philidor", "anderssen", "morphy"),
  },
  {
    id: "invaders",
    name: "Visitors",
    text: "They crossed the galaxy to play you. They still can't castle through check.",
    how: "Stop the invasion in Road To GM",
    href: "/road-to-gm",
    goal: duels("scout", "inspector", "overlord"),
  },
];

/** O que guardamos dos conjuntos. */
export interface PieceSets {
  chosen: SetId;
  /** Quando a pessoa escolheu, para valer a escolha mais nova entre dois aparelhos. */
  at: number;
  /** Os que ela já viu que ganhou. Continuam dela mesmo se a regra mudar. */
  received: readonly SetId[];
}

export const EMPTY_PIECES: PieceSets = { chosen: "club", at: 0, received: [] };

export function owns(progress: Earning, { id, goal }: PieceSet) {
  if (progress.pieces.received.includes(id)) return true;
  const { have, need } = goal(progress);
  return have >= need;
}

/** Os que a pessoa ganhou e ainda não viu. */
export function newSets(progress: Earning) {
  return SETS.filter((set) => set.id !== "club" && !progress.pieces.received.includes(set.id) && owns(progress, set));
}

/** O conjunto em uso. Um arquivo mexido não libera o que a pessoa não ganhou. */
export function chosenSet(progress: Earning): SetId {
  const set = SETS.find(({ id }) => id === progress.pieces.chosen);
  return set && owns(progress, set) ? set.id : "club";
}

export function chooseSet<P extends Earning>(progress: P, chosen: SetId, at: number): P {
  return { ...progress, pieces: { ...progress.pieces, chosen, at } };
}

/** Marca tudo o que é novo como visto. */
export function receiveSets<P extends Earning>(progress: P): P {
  const fresh = newSets(progress);
  if (fresh.length === 0) return progress;
  const received = join(progress.pieces.received, fresh.map(({ id }) => id));
  return { ...progress, pieces: { ...progress.pieces, received } };
}

/** Sempre na mesma ordem, para a comparação com a conta não ver diferença onde não há. */
function join(a: readonly SetId[], b: readonly SetId[]) {
  return SETS.map(({ id }) => id).filter((id) => a.includes(id) || b.includes(id));
}

export function mergePieces(a: PieceSets, b: PieceSets): PieceSets {
  const { chosen, at } = b.at > a.at ? b : a;
  return { chosen, at, received: join(a.received, b.received) };
}

/** Lê o que foi salvo. O texto pode ter sido mexido, então nada é dado como certo. */
export function parsePieces(saved: unknown): PieceSets {
  const { chosen, at, received } = (saved ?? {}) as Partial<Record<keyof PieceSets, unknown>>;
  const known = SETS.find(({ id }) => id === chosen);
  return {
    chosen: known?.id ?? "club",
    at: known && isTime(at) ? at : 0,
    received: Array.isArray(received) ? join(received, []) : [],
  };
}

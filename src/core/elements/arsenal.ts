import type { RatedMode } from "../progress/progress";
import { isTime } from "../progress/limits";
import { ELEMENTS, type Element } from "./elements";

/** Os elementos que a pessoa já tem e o que ela usa. */
export interface Arsenal {
  /** Quantos elementos ela já ganhou, além dos dois do começo. */
  won: number;
  element: Element;
  /** Quando escolheu o elemento, para juntar dois aparelhos. */
  at: number;
}

/** Todo mundo começa com o fogo e a água. Os outros vêm um por vitória, na ordem de ELEMENTS. */
const FIRST_ELEMENTS = 2;
const MOST = ELEMENTS.length - FIRST_ELEMENTS;

export const EMPTY_ARSENAL: Arsenal = { won: 0, element: "fire", at: 0 };

export const unlocked = ({ won }: Arsenal): readonly Element[] => ELEMENTS.slice(0, FIRST_ELEMENTS + won);

/** O próximo elemento a ganhar, ou null se a pessoa já tem todos. */
export const nextElement = ({ won }: Arsenal): Element | null => ELEMENTS[FIRST_ELEMENTS + won] ?? null;

export const winElement = (arsenal: Arsenal): Arsenal =>
  arsenal.won < MOST ? { ...arsenal, won: arsenal.won + 1 } : arsenal;

export const mergeArsenal = (a: Arsenal, b: Arsenal): Arsenal => ({
  ...(b.at > a.at ? b : a),
  won: Math.max(a.won, b.won),
});

/** Quem já tinha vencido neste modo antes de haver elementos para ganhar começa com os que mereceu. */
export function parseArsenal(saved: Partial<Arsenal> | undefined, { games }: Pick<RatedMode, "games">): Arsenal {
  const earned = games.filter(({ outcome }) => outcome === "win").length;
  const kept = Number.isInteger(saved?.won) ? Number(saved!.won) : 0;
  const won = Math.min(MOST, Math.max(0, kept, earned));
  const element = unlocked({ ...EMPTY_ARSENAL, won }).find((one) => one === saved?.element);
  return element ? { won, element, at: isTime(saved?.at) ? saved!.at! : 0 } : { ...EMPTY_ARSENAL, won };
}

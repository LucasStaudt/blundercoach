import type { Color, Game, MoveInput } from "../chess/game";
import type { Position } from "./position";

export const ELEMENTS = ["fire", "water", "ice", "lightning"] as const;
export type Element = (typeof ELEMENTS)[number];

/** O elemento de cada lado. */
export type Elements = Readonly<Record<Color, Element>>;

/** Quanto a barra precisa encher para soltar o poder. Os números vêm de partidas do computador contra ele mesmo. */
export const COSTS: Readonly<Record<Element, number>> = { fire: 5, water: 9, ice: 4, lightning: 4 };
/** O que cada lance dá, e o que se soma por capturar. */
export const ENERGY = { move: 1, capture: 1 } as const;

/** Quantas peças um raio atinge. */
export const BOLT_JUMPS = 3;

/*
 * Os tempos são contados em lances de um lado só: dois deles fazem uma rodada.
 */
/** O fogo aceso agora queima depois da resposta do outro lado. */
export const FIRE_WARNING = 2;
export const FIRE_LASTS = 4;
/** O gelo segura por duas respostas, e o raio por uma. Entre elas, a peça também não protege nada. */
export const FREEZE_LASTS = 4;
export const STUN_LASTS = 2;

/** Um lance comum. Com a barra cheia, ele pode vir depois de um poder, solto em uma casa. */
export interface ElementMove extends MoveInput {
  cast?: string;
}

/** O que aconteceu no tabuleiro, na ordem, para a tela mostrar. */
export type BoardEvent =
  | { kind: "ignite" | "fizzle" | "douse" | "splash" | "rock" | "freeze" | "stun" | "strike"; square: string }
  /** `piece` é a letra do FEN da peça que o fogo levou. */
  | { kind: "burn"; square: string; piece: string | null }
  | { kind: "tide"; ranks: readonly number[]; flow: 1 | -1 }
  | { kind: "push" | "drift" | "bolt"; from: string; to: string };

type PlayedMove = Game["moves"][number];

export interface PlayedElementMove extends ElementMove, PlayedMove {
  /** O que o poder fez, e a posição logo depois dele e antes do lance. */
  events: readonly BoardEvent[];
  charged: Position | null;
  /** A posição depois do lance e antes de o tabuleiro se mexer. */
  between: Position;
  /** O que o tabuleiro fez em seguida. */
  after: readonly BoardEvent[];
}

export const other = (side: Color): Color => (side === "white" ? "black" : "white");

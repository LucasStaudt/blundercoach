import type { Color, Game, MoveInput } from "../chess/game";
import type { Position } from "./position";

export const ELEMENTS = ["fire", "water", "earth", "air"] as const;
export type Element = (typeof ELEMENTS)[number];

/** O elemento de cada lado, escolhido antes da partida. */
export type Elements = Readonly<Record<Color, Element>>;

/*
 * Os tempos são contados em lances de um lado só: dois deles fazem uma rodada.
 */

/** Quantas vezes cada elemento pode ser usado. Os números vêm de partidas do computador contra ele mesmo. */
export const CHARGES: Readonly<Record<Element, number>> = { fire: 4, water: 3, earth: 4, air: 2 };
/** O fogo aceso agora queima depois da resposta do outro lado. */
export const FIRE_WARNING = 2;
/** Por quanto tempo a casa continua em chamas depois disso. */
export const FIRE_LASTS = 4;
/** Por quanto tempo a pedra do poder da terra fica de pé, sem contar o lance que a levantou. */
export const ROCK_LASTS = 8;
/** Até onde o ar leva uma peça, em casas. */
export const FLIGHT = 2;

/** Um lance comum ou um poder. No fogo e na terra, `from` e `to` são a mesma casa. */
export interface ElementMove extends MoveInput {
  element?: Element;
}

/** O que aconteceu no tabuleiro, na ordem, para a tela mostrar. */
export type BoardEvent =
  | { kind: "ignite" | "rock" | "fizzle"; square: string }
  /** `piece` é a letra do FEN da peça que o fogo levou. */
  | { kind: "burn"; square: string; piece: string | null }
  | { kind: "wave"; flow: 1 | -1 }
  | { kind: "push" | "fly" | "carry" | "drift"; from: string; to: string };

type PlayedMove = Game["moves"][number];

export interface PlayedElementMove extends ElementMove, PlayedMove {
  /** O que o lance fez na hora. */
  events: readonly BoardEvent[];
  /** A posição depois do lance e antes de o tabuleiro se mexer. */
  between: Position;
  /** O que o tabuleiro fez em seguida. */
  after: readonly BoardEvent[];
}

export const other = (side: Color): Color => (side === "white" ? "black" : "white");

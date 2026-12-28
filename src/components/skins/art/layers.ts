import type { PieceCode } from "../../board/PieceIcon";

/** Os papéis de cor de um conjunto. Cada lado do tabuleiro dá a sua cor para cada papel. */
export type Tone = "body" | "shade" | "deep" | "line" | "accent" | "glow";

/** Um pedaço de peça. As peças são desenhadas em uma grade de 100 x 100, com a base em y = 90. */
export interface Layer {
  d: string;
  fill?: Tone;
  stroke?: Tone;
  width?: number;
  shift?: readonly [number, number];
}

type Palette = Record<Tone, string>;

export interface PieceArt {
  white: Palette;
  black: Palette;
  pieces: Record<PieceCode, readonly Layer[]>;
  /** Pontas retas e sem suavização, para desenho em pixels. */
  crisp?: boolean;
}

/** Uma forma cheia com contorno. */
export const shape = (d: string, fill: Tone = "body", width = 4): Layer => ({ d, fill, stroke: "line", width });
/** Uma forma cheia sem contorno. */
export const fill = (d: string, tone: Tone = "line"): Layer => ({ d, fill: tone });
/** Só o traço. */
export const line = (d: string, width = 3, tone: Tone = "line"): Layer => ({ d, stroke: tone, width });

export function oval(x: number, y: number, rx: number, ry = rx) {
  return `M${x - rx} ${y}a${rx} ${ry} 0 1 1 ${rx * 2} 0a${rx} ${ry} 0 1 1 ${-rx * 2} 0z`;
}

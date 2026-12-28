import type { ReactNode } from "react";
import { PieceShape, type PieceCode } from "@/components/board/PieceIcon";

/*
 * Os badges são desenhados em uma grade de 120 x 120, com o centro da cena em 60, 60. As cores são
 * sempre as variáveis do tema: um badge que falta usa o mesmo desenho com as cores trocadas.
 */
export const INK = "var(--color-ink)";
export const PAPER = "var(--color-paper)";
export const SUN = "var(--color-sun)";
export const GOLD = "var(--color-gold)";
export const GROUND = "var(--color-ground)";
export const LEAF = "var(--color-board-dark)";
export const MINT = "var(--color-board-light)";
export const WATER = "var(--color-water)";
export const STONE = "var(--color-stone)";
export const AIR = "var(--color-air)";

export interface BadgeArt {
  /** A cor atrás da cena. */
  back: string;
  scene: ReactNode;
}

interface InkProps {
  d: string;
  fill?: string;
  width?: number;
  at?: string;
}

/** Uma forma cheia com contorno. */
export function Shape({ d, fill = PAPER, width = 3.5, at }: InkProps) {
  return <path d={d} fill={fill} stroke={INK} strokeWidth={width} transform={at} />;
}

/** Só o traço. */
export function Line({ d, fill = INK, width = 3, at }: InkProps) {
  return <path d={d} fill="none" stroke={fill} strokeWidth={width} transform={at} />;
}

/** Só a cor. */
export function Flat({ d, fill = INK, at }: Omit<InkProps, "width">) {
  return <path d={d} fill={fill} transform={at} />;
}

export function dot(x: number, y: number, rx: number, ry = rx) {
  return `M${x - rx} ${y}a${rx} ${ry} 0 1 1 ${rx * 2} 0a${rx} ${ry} 0 1 1 ${-rx * 2} 0z`;
}

interface PieceProps {
  piece: PieceCode;
  color?: "white" | "black";
  /** O meio da base da peça. */
  x: number;
  y: number;
  size?: number;
  turn?: number;
}

export function Piece({ piece, color, x, y, size = 45, turn = 0 }: PieceProps) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size / 45}) translate(-22.5 -40)`}>
      <PieceShape piece={piece} color={color} />
    </g>
  );
}

export function Letters({ children, x, y, size, fill = INK }: { children: string; x: number; y: number; size: number; fill?: string }) {
  return (
    <text x={x} y={y} fontSize={size} fill={fill} textAnchor="middle" style={{ fontFamily: "var(--font-display)" }} className="font-display">
      {children}
    </text>
  );
}

/** Victor, o cavalo preto de cachecol, como no desenho dele em NemesisIcon. */
export function Victor({ at }: { at: string }) {
  return (
    <g transform={at}>
      <path fill={SUN} stroke={INK} strokeWidth="4" d="M68 77l46-19-9 14 18 6-43 9 32 12-21 1-5 10-26-22z" />
      <path fill={INK} stroke={PAPER} strokeWidth="2.5" d="M30 107v-9c0-13 21-20 24-39L33 75l-15-7-3-14 26-26 2-17 16 11 13-12 1 16q35 13 25 62l-8 10v9z" />
      <path fill={PAPER} d="M24 59l5-3 3 4-6 3zM76 34q18 12 14 33z" />
      <path fill={SUN} stroke={INK} strokeWidth="3" d="M43 71l53 8-3 14-57-10z" />
    </g>
  );
}

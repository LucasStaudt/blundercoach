import { BOARDS, type BoardId } from "@/core/skins/boards";
import type { ReactNode } from "react";
import { SkinShape } from "@/components/skins/SkinShape";
import type { SetId } from "@/core/skins/skins";
import type { PieceCode } from "./PieceIcon";

interface Arrow {
  from: string;
  to: string;
  color: string;
}

interface BoardPreviewProps {
  board?: BoardId;
  /** Só a primeira parte do FEN: a posição das peças. */
  position: string;
  label: string;
  arrows?: Arrow[];
  /** Casas pintadas sem seta, para o que fica perto demais. */
  marks?: string[];
  /** O que há no chão, embaixo das peças. */
  children?: ReactNode;
  /** O conjunto de peças. Sem ele, vale o do site. */
  set?: SetId;
}

const SIZE = 45;

function center(square: string) {
  return {
    x: (square.charCodeAt(0) - 97 + 0.5) * SIZE,
    y: (8 - Number(square[1]) + 0.5) * SIZE,
  };
}

function readPieces(position: string) {
  return position.split("/").flatMap((row, y) => {
    let x = 0;
    return [...row].flatMap((char) => {
      if (/\d/.test(char)) {
        x += Number(char);
        return [];
      }
      return [{ char, x: x++, y }];
    });
  });
}

/** Tabuleiro parado, para ilustrar páginas. O jogável é o GameBoard. */
export function BoardPreview({ position, label, board = "classic", arrows = [], marks = [], set = "club", children }: BoardPreviewProps) {
  return (
    <svg
      viewBox="0 0 360 360"
      role="img"
      aria-label={label}
      className="block aspect-square w-full border-4 border-ink"
    >
      <rect width="360" height="360" fill={BOARDS[board].light} />
      {Array.from({ length: 32 }, (_, i) => {
        const row = Math.floor(i / 4);
        const column = (i % 4) * 2 + ((row + 1) % 2);
        return (
          <rect
            key={i}
            x={column * SIZE}
            y={row * SIZE}
            width={SIZE}
            height={SIZE}
            fill={BOARDS[board].dark}
          />
        );
      })}
      {[...arrows, ...marks.map((to) => ({ to, color: "var(--color-gold)" }))].map(({ to, color }) => (
        <rect
          key={`casa-${to}`}
          x={center(to).x - SIZE / 2}
          y={center(to).y - SIZE / 2}
          width={SIZE}
          height={SIZE}
          fill={color}
        />
      ))}
      {children}
      {readPieces(position).map(({ char, x, y }) => (
        <g key={`${x}-${y}`} transform={`translate(${x * SIZE} ${y * SIZE})`}>
          <SkinShape
            set={set}
            piece={char.toLowerCase() as PieceCode}
            color={char === char.toUpperCase() ? "white" : "black"}
          />
        </g>
      ))}
      {arrows.map(({ from, to, color }) => {
        const a = center(from);
        const b = center(to);
        const angle = Math.atan2(b.y - a.y, b.x - a.x);
        const length = Math.hypot(b.x - a.x, b.y - a.y) - 12;
        return (
          <path
            key={`seta-${from}-${to}`}
            transform={`translate(${a.x} ${a.y}) rotate(${(angle * 180) / Math.PI})`}
            d={`M14 -4H${length - 14}V-11L${length} 0L${length - 14} 11V4H14Z`}
            fill={color}
            stroke="var(--color-ink)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        );
      })}
    </svg>
  );
}

export type PieceCode = "p" | "n" | "b" | "r" | "q" | "k";

// Desenhos próprios, em uma grade de 45 x 45.
const BASE = "M10 40h25v-4c0-2-2-3-4-3H14c-2 0-4 1-4 3z";
const SHAPES: Record<PieceCode, string[]> = {
  p: [
    "M16 33c4-4 4-8 4-12h5c0 4 0 8 4 12z",
    "M16 19h13v3H16z",
    "M22.5 7a6.5 6.5 0 1 1 0 13a6.5 6.5 0 1 1 0-13z",
  ],
  r: ["M12 7h5v4h3.5V7h4v4H28V7h5v9l-3 3v10l3 4H12l3-4V19l-3-3z"],
  b: [
    "M17 24h11l2 9H15z",
    "M22.5 8c6 4 8 8 8 11 0 4-3 6-8 6s-8-2-8-6c0-3 2-7 8-11z",
    "M22.5 3.5a2.8 2.8 0 1 1 0 5.6a2.8 2.8 0 1 1 0-5.6z",
  ],
  q: [
    "M8 12l7 9 2-13 5.5 11L28 8l2 13 7-9-4 21H12z",
    "M8 9a2.3 2.3 0 1 1 0 4.6a2.3 2.3 0 1 1 0-4.6zM17 5a2.3 2.3 0 1 1 0 4.6a2.3 2.3 0 1 1 0-4.6zM28 5a2.3 2.3 0 1 1 0 4.6a2.3 2.3 0 1 1 0-4.6zM37 9a2.3 2.3 0 1 1 0 4.6a2.3 2.3 0 1 1 0-4.6z",
  ],
  k: [
    "M22.5 15c-3-5-13-4-13 4 0 5 4 8 5 14h16c1-6 5-9 5-14 0-8-10-9-13-4z",
    "M21 3h3v3h3v3h-3v6h-3V9h-3V6h3z",
  ],
  n: [
    "M13 33c0-7 6-9 7-14-3 1-5 4-8 4-2 0-4-2-4-4 2-4 6-6 7-9l1-6 4 4c9 0 14 6 14 15 0 4-1 7-1 10z",
  ],
};

interface PieceIconProps {
  piece: PieceCode;
  color?: "white" | "black";
}

/** Grupo SVG de uma peça. Use dentro de um <svg>. */
export function PieceShape({ piece, color = "white" }: PieceIconProps) {
  const white = color === "white";
  return (
    <g
      fill={white ? "var(--color-paper)" : "var(--color-ink)"}
      stroke={white ? "var(--color-ink)" : "var(--color-paper)"}
      strokeWidth={white ? 2 : 1}
      strokeLinejoin="round"
    >
      {[...SHAPES[piece], BASE].map((d) => (
        <path key={d} d={d} />
      ))}
    </g>
  );
}

export function PieceIcon({ className, ...shape }: PieceIconProps & { className?: string }) {
  return (
    <svg viewBox="0 0 45 45" aria-hidden="true" className={className}>
      <PieceShape {...shape} />
    </svg>
  );
}

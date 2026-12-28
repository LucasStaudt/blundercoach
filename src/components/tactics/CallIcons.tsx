import { PieceShape } from "@/components/board/PieceIcon";

interface CallIconProps {
  className?: string;
}

/** Um golpe de verdade: a peça com o estouro atrás. */
export function RealIcon({ className }: CallIconProps) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true" className={className}>
      <path
        d="M30 1l5 11 10-7-1 12 12-1-7 10 10 4-10 5 7 10-12-1 1 12-10-7-5 10-5-10-10 7 1-12-12 1 7-10-10-5 10-4-7-10 12 1-1-12 10 7z"
        fill="var(--color-sun)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <g transform="translate(12 9) scale(0.8)">
        <PieceShape piece="n" />
      </g>
    </svg>
  );
}

/** Um golpe que não existe: um peão que virou fantasma. */
export function GhostIcon({ className }: CallIconProps) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true" className={className}>
      <path
        d="M30 4a11 11 0 0 1 8 18.500h4v5h-3c1 8 5 13 7 20 1 4 3 6 6 8-6 2-9 0-11-3-2 4-6 5-9 1-3 4-7 4-10 0-3 4-7 3-9-1-2 3-5 5-11 3 3-2 5-4 6-8 2-7 6-12 7-20h-3v-5h4a11 11 0 0 1 8-18.500z"
        transform="translate(3 0) scale(0.9 1)"
        fill="var(--color-paper)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="26" cy="14" r="2.4" fill="var(--color-ink)" />
      <circle cx="34" cy="14" r="2.4" fill="var(--color-ink)" />
      <ellipse cx="30" cy="35" rx="3" ry="4.500" fill="var(--color-ink)" />
    </svg>
  );
}

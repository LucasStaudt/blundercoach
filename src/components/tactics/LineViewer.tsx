"use client";

import { ActionButton } from "@/components/board/MatchPanel";
import type { Game } from "@/core/chess/game";

interface LineViewerProps {
  title: string;
  line: Game;
  /** Quantos lances da linha estão no tabuleiro. */
  shown: number;
  onShow: (count: number) => void;
}

/** Passa por uma sequência de lances, um de cada vez, com o tabuleiro ao lado. */
export function LineViewer({ title, line, shown, onShow }: LineViewerProps) {
  const [, turn, , , , number] = line.start.split(" ");
  const offset = turn === "w" ? 0 : 1;
  return (
    <section className="mt-4" aria-label={title}>
      <h2 className="font-bold">{title}</h2>
      <ol className="mt-1 flex max-h-40 flex-wrap gap-1 overflow-y-auto">
        {line.moves.map(({ notation }, index) => {
          const white = (index + offset) % 2 === 0;
          const count = Number(number) + Math.floor((index + offset) / 2);
          return (
            <li key={index}>
              <button
                type="button"
                aria-current={shown === index + 1 ? "step" : undefined}
                onClick={() => onShow(index + 1)}
                className="min-h-11 border-2 border-ink px-2 text-base hover:bg-board-light aria-[current]:bg-gold"
              >
                {(white || index === 0) && `${count}${white ? "." : "…"} `}
                {notation}
              </button>
            </li>
          );
        })}
      </ol>
      <div className="grid grid-cols-2 gap-2">
        <ActionButton onClick={() => onShow(shown - 1)} disabled={shown === 0}>
          Back
        </ActionButton>
        <ActionButton onClick={() => onShow(shown + 1)} disabled={shown === line.moves.length}>
          Next move
        </ActionButton>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import type { DuelId } from "@/core/chess/duel";
import type { Talk } from "@/core/road/people";

interface DialogueProps {
  name: string;
  talk: Talk;
  onAccept: (duel: DuelId) => void;
  onClose: () => void;
}

/** A conversa com alguém da cidade, uma fala por vez. */
export function Dialogue({ name, talk, onAccept, onClose }: DialogueProps) {
  const [page, setPage] = useState(0);
  const main = useRef<HTMLButtonElement>(null);
  const last = page >= talk.lines.length - 1;
  const challenge = last ? talk.challenge : undefined;

  // Assim dá para seguir a conversa inteira pelo teclado.
  useEffect(() => {
    main.current?.focus({ preventScroll: true });
  }, [page]);

  return (
    <section
      role="dialog"
      aria-label={name}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      className="absolute inset-x-3 bottom-3 mx-auto max-w-2xl border-4 border-ink bg-paper p-4 pt-6"
    >
      <h2 className="absolute -top-5 left-3 border-2 border-ink bg-gold px-3 py-0.5 font-display text-lg">{name}</h2>
      <p aria-live="polite" className="min-h-14 text-xl leading-snug">
        {talk.lines[page]}
      </p>
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        {challenge && (
          <button type="button" onClick={onClose} className={`${BUTTON} hover:bg-board-light`}>
            Not now
          </button>
        )}
        <button
          ref={main}
          type="button"
          onClick={challenge ? () => onAccept(challenge) : last ? onClose : () => setPage(page + 1)}
          className={`${BUTTON} bg-sun hover:bg-gold`}
        >
          {challenge ? "Accept the duel" : last ? "Bye!" : "Next"}
        </button>
      </div>
    </section>
  );
}

const BUTTON = "min-h-12 border-2 border-ink px-4 font-display";

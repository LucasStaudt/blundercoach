"use client";

import { useEffect, useRef } from "react";
import { ActionButton } from "@/components/board/MatchPanel";

interface ChapterOpeningProps {
  title: string;
  text: string;
  onStart: () => void;
}

/** O que aconteceu entre um capítulo e outro. Cobre a cidade, para ninguém andar enquanto lê. */
export function ChapterOpening({ title, text, onStart }: ChapterOpeningProps) {
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    box.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="absolute inset-0 grid place-items-center p-3">
      <section
        ref={box}
        role="dialog"
        aria-label={title}
        tabIndex={-1}
        className="max-w-xl border-4 border-ink bg-paper p-5 outline-none"
      >
        <h2 className="font-display text-2xl leading-tight">{title}</h2>
        <p className="mt-2 text-lg leading-snug">{text}</p>
        <ActionButton onClick={onStart} main>
          Off we go
        </ActionButton>
      </section>
    </div>
  );
}

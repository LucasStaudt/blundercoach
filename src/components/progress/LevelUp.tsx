"use client";

import { useEffect, useState } from "react";
import { PieceIcon } from "@/components/board/PieceIcon";
import { readProgress, subscribe } from "@/components/play/useProgress";
import { levelOf, type Level } from "@/core/progress/level";

const SHOWN_MS = 6000;

/** O aviso de que a pessoa subiu de nível, em qualquer página. */
export function LevelUp() {
  const [level, setLevel] = useState<Level | null>(null);

  useEffect(() => {
    let last = levelOf(readProgress().points);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = subscribe(() => {
      const next = levelOf(readProgress().points);
      if (next.number > last.number) {
        setLevel(next);
        clearTimeout(timer);
        timer = setTimeout(() => setLevel(null), SHOWN_MS);
      }
      last = next;
    });
    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 top-4 z-20 flex justify-center">
      {level && (
        <p className="flex items-center gap-3 border-4 border-ink bg-gold py-2 pr-5 pl-3 font-display text-xl shadow-block">
          <PieceIcon piece={level.rank.piece} className="size-10" />
          {level.number === level.rank.from ? `Level ${level.number}! You are a ${level.rank.name} now.` : `Level ${level.number}!`}
        </p>
      )}
    </div>
  );
}

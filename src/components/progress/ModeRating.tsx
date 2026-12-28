"use client";

import { useProgress } from "@/components/play/useProgress";
import type { Mode } from "@/config/navigation";
import { ratingsOf } from "@/core/progress/ratings";

/** O rating da pessoa em um modo, na página inicial. Não aparece para quem ainda não jogou nele. */
export function ModeRating({ mode }: { mode: Mode["href"] }) {
  const progress = useProgress();
  const rating = progress && ratingsOf(progress)[mode];
  if (!rating) return null;
  return (
    <span className="border-2 border-ink bg-gold px-2 text-base font-bold tabular-nums">
      <span className="sr-only">Your rating: </span>
      <span aria-hidden="true">You: </span>
      {Math.round(rating)}
    </span>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { demoOf, type Show } from "@/core/elements/demos";
import { ElementBoard } from "./ElementBoard";
import { describeShow } from "./powerText";

const FRAME_MS = 2000;
const PAUSE_MS = 3000;
const STILL = () => {};

/** O tabuleiro antes da partida: uma cena curta, que se repete, do que a pessoa escolheu ver. */
export function ElementDemo({ show }: { show: Show }) {
  const frames = useMemo(() => demoOf(show), [show]);
  const [{ frame, round }, setScene] = useState({ frame: 0, round: 0 });
  const last = frame === frames.length - 1;

  useEffect(() => {
    // Quem pede menos movimento vê a cena uma vez só, e ela para no fim.
    if (last && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next = () => setScene(last ? { frame: 0, round: round + 1 } : { frame: frame + 1, round });
    const timer = setTimeout(next, last ? PAUSE_MS : FRAME_MS);
    return () => clearTimeout(timer);
  }, [frame, round, last]);

  const { name, text } = describeShow(show);
  return (
    <figure>
      <div inert>
        <ElementBoard key={round} game={frames[frame]} orientation="white" moves={[]} silent onMove={STILL} />
      </div>
      <figcaption className="mt-3 rounded-lg bg-paper px-3 py-2 leading-snug max-md:sr-only">
        <strong>{name}.</strong> {text}
      </figcaption>
    </figure>
  );
}

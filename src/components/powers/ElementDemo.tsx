"use client";

import { useEffect, useMemo, useState } from "react";
import { demoOf } from "@/core/elements/demos";
import { ELEMENTS, type Element } from "@/core/elements/elements";
import type { MapEventKind } from "@/core/elements/map";
import { ElementBoard } from "./ElementBoard";
import { ELEMENT_TEXT, EVENT_TEXT } from "./powerText";

const FRAME_MS = 1500;
const PAUSE_MS = 3000;
const STILL = () => {};

const isElement = (show: Element | MapEventKind): show is Element => ELEMENTS.some((one) => one === show);

/** O tabuleiro antes da partida: uma cena curta, que se repete, do elemento ou do acontecimento escolhido. */
export function ElementDemo({ show }: { show: Element | MapEventKind }) {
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

  const { name, text } = isElement(show) ? ELEMENT_TEXT[show] : EVENT_TEXT[show];
  return (
    <figure>
      <div inert>
        <ElementBoard key={round} game={frames[frame]} orientation="white" moves={[]} onMove={STILL} />
      </div>
      <figcaption className="mt-2 border-2 border-ink bg-paper px-3 py-2 leading-snug max-md:sr-only">
        <strong>{name}.</strong> {text}
      </figcaption>
    </figure>
  );
}

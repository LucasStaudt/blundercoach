import type { ReactNode } from "react";
import type { Terrain } from "@/core/elements/game";
import type { MapEventKind } from "@/core/elements/map";
import type { Element } from "@/core/elements/elements";
import styles from "./elements.module.css";

/** Os quatro desenhos deste modo, em uma grade de 24 x 24. Servem de ícone e de aviso no tabuleiro. */
const GLYPHS: Record<Element, ReactNode> = {
  fire: (
    <>
      <path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z" fill="var(--color-sun)" />
      <path d="M12 13c2 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z" fill="var(--color-gold)" strokeWidth="1.2" />
    </>
  ),
  water: (
    <>
      <path d="M12 2c4 5 7 9 7 13a7 7 0 0 1-14 0c0-4 3-8 7-13z" fill="var(--color-water)" />
      <path d="M8.5 15a3.5 3.5 0 0 0 3 3.5" fill="none" stroke="var(--color-paper)" />
    </>
  ),
  earth: (
    <>
      <path d="M2 20l3-9 5-6 6 2 5 6 1 7z" fill="var(--color-stone)" />
      <path d="M10 5l2 7-4 8M12 12l6 2" fill="none" strokeWidth="1.4" />
    </>
  ),
  air: (
    <path
      d="M2 9h12a3 3 0 1 0-3-3M2 13h17a3 3 0 1 1-3 3M2 17h8a2.5 2.5 0 1 1-2.5 2.5"
      fill="none"
      strokeWidth="2.6"
    />
  ),
};

const EVENT_GLYPH: Record<MapEventKind, Element> = { volcano: "fire", river: "water", quake: "earth", whirlwind: "air" };

export function ElementIcon({ element, className }: { element: Element; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <Glyph element={element} />
    </svg>
  );
}

export const EventIcon = ({ event, className }: { event: MapEventKind; className?: string }) => (
  <ElementIcon element={EVENT_GLYPH[event]} className={className} />
);

function Glyph({ element }: { element: Element }) {
  return (
    <g stroke="var(--color-ink)" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
      {GLYPHS[element]}
    </g>
  );
}

/** Lances dos dois lados viram rodadas, que é como a pessoa conta. */
const turnsUntil = (moves: number) => Math.ceil(moves / 2);

/** O chão de uma casa, em uma grade de 45 x 45 como a das peças. */
export function TerrainShape({ terrain, square }: { terrain: Terrain; square?: string }) {
  if (terrain.kind === "warning") {
    // A onda ocupa duas fileiras inteiras: a contagem aparece só de onde ela vem, e as outras casas mostram para onde vai.
    const start = terrain.of !== "wave" || square?.[0] === (terrain.flow > 0 ? "a" : "h");
    return <Warning of={terrain.of} moves={terrain.in} flow={terrain.of === "wave" ? terrain.flow : 0} counted={start} />;
  }
  if (terrain.kind === "river") return <River flow={terrain.flow} />;
  return { fire: <Fire />, rock: <Rock />, whirlwind: <Whirlwind /> }[terrain.kind];
}

export function TerrainTile({ terrain, square, turned }: { terrain: Terrain; square: string; turned: boolean }) {
  return (
    <svg viewBox="0 0 45 45" aria-hidden="true" className="absolute inset-0 size-full overflow-hidden">
      <TerrainShape terrain={turned && "flow" in terrain ? { ...terrain, flow: -terrain.flow as 1 | -1 } : terrain} square={turned ? mirror(square) : square} />
    </svg>
  );
}

/** Com o tabuleiro virado, a coluna a fica à direita. */
const mirror = (square: string) => "hgfedcba"["abcdefgh".indexOf(square[0])] + square[1];

function Fire() {
  return (
    <g stroke="var(--color-ink)" strokeWidth="1.8" strokeLinejoin="round">
      <rect width="45" height="45" fill="#7a2413" stroke="none" />
      <path d="M0 34l9-5 8 6 10-7 9 6 9-4v15H0z" fill="var(--color-sun)" strokeWidth="1.4" />
      <g className={styles.flame}>
        <path d="M8 41C2 30 9 25 9 15c5 3 6 7 6 11 4-6 6-13 4-22 9 6 11 13 11 21 2-2 3-5 3-9 6 8 8 17 3 25z" fill="var(--color-sun)" />
      </g>
      <g className={styles.flameInner}>
        <path d="M15 41c-3-7 2-10 4-15 3 3 3 5 3 7 2-2 3-4 3-7 6 6 6 11 3 15z" fill="var(--color-gold)" />
      </g>
    </g>
  );
}

function Rock() {
  return (
    <g stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" className={styles.rise}>
      <path d="M3 41l3-15 9-15 13-5 11 13 3 22z" fill="var(--color-stone)" />
      <path d="M15 11l6 11-6 19H3l3-15z" fill="#6d7b74" />
      <path d="M21 22l12 3 6-6" fill="none" strokeWidth="1.5" />
      <path d="M33 25l-2 16" fill="none" strokeWidth="1.5" />
      <path d="M19 9l8-1 5 6-8 4z" fill="#c3cdc8" stroke="none" />
    </g>
  );
}

function River({ flow }: { flow: 1 | -1 }) {
  // Cada onda se repete a cada casa, então uma casa continua na outra.
  const wave = (y: number) => `M-45 ${y}${"q11.25 -7 22.5 0t22.5 0".repeat(3)}`;
  return (
    <>
      <rect width="45" height="45" fill="var(--color-water)" />
      <g fill="none" stroke="var(--color-paper)" strokeWidth="2.2" opacity="0.75">
        <g className={flow > 0 ? styles.flowRight : styles.flowLeft}>
          <path d={wave(10)} />
          <path d={wave(38)} />
        </g>
        <g className={flow > 0 ? styles.flowRightSlow : styles.flowLeftSlow}>
          <path d={wave(24)} />
        </g>
      </g>
    </>
  );
}

function Whirlwind() {
  return (
    <>
      <rect width="45" height="45" fill="var(--color-air)" />
      <g className={styles.spin} fill="none" stroke="var(--color-ink)" strokeWidth="2.2" strokeLinecap="round">
        <circle cx="22.5" cy="22.5" r="20" stroke="none" />
        <path d="M22.5 22.5c0-4 6-4 6 1 0 7-12 8-13-1-1-11 16-13 19-1 2 12-13 19-22 12" />
        <path d="M5 21c1-9 8-16 17-17" strokeWidth="3" />
        <path d="M41 26c-2 8-8 14-16 15" strokeWidth="3" />
      </g>
    </>
  );
}

const WARNINGS = {
  fire: { element: "fire", color: "var(--color-sun)" },
  rock: { element: "earth", color: "var(--color-stone)" },
  wave: { element: "water", color: "var(--color-water)" },
  whirlwind: { element: "air", color: "var(--color-air)" },
} as const;

/** Moldura tracejada, com o desenho do que vem e em quantas rodadas. */
function Warning({ of, moves, flow, counted }: { of: keyof typeof WARNINGS; moves: number; flow: 1 | -1 | 0; counted: boolean }) {
  const { element, color } = WARNINGS[of];
  const soon = moves <= 2;
  return (
    <>
      <rect width="45" height="45" fill={color} className={soon ? styles.pulse : ""} opacity="0.55" />
      <rect x="1.5" y="1.5" width="42" height="42" fill="none" stroke="var(--color-ink)" strokeWidth="2.2" strokeDasharray="6 4" />
      {flow !== 0 && (
        <path
          d="M15 14l10 8.5-10 8.5M25 14l10 8.5-10 8.5"
          transform={flow > 0 ? "translate(-2.5 0)" : "matrix(-1 0 0 1 47.5 0)"}
          fill="none"
          stroke="var(--color-ink)"
          strokeWidth="2.5"
          opacity="0.6"
        />
      )}
      {counted && <g transform="translate(25.5 0)">
        <rect width="19.5" height="13" fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="1.5" />
        <g transform="translate(0.8 1) scale(0.46)">
          <Glyph element={element} />
        </g>
        <text x="15" y="10.5" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--color-ink)">
          {turnsUntil(moves)}
        </text>
      </g>}
    </>
  );
}

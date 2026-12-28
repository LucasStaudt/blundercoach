import type { ReactNode } from "react";
import type { Terrain } from "@/core/elements/game";
import type { MapEventKind, Scene } from "@/core/elements/map";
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
  ice: (
    <>
      <path d="M12 1.5l6.5 7L12 22.5 5.5 8.5z" fill="var(--color-ice)" />
      <path d="M12 1.5v21M5.5 8.5l6.5 3 6.5-3" fill="none" strokeWidth="1.3" />
      <path d="M8.3 8l2.4-2.8" fill="none" stroke="var(--color-paper)" />
    </>
  ),
  lightning: <path d="M14.5 1.5L4.5 13.5h6L8.5 22.5l11-13h-6.5z" fill="var(--color-bolt)" />,
};

const EVENT_GLYPH: Record<MapEventKind, Element> = { lava: "fire", tide: "water", iceberg: "ice", bolts: "lightning" };
/** O desenho de cada cenário, que é o do elemento que manda nele. */
export const SCENE_GLYPH: Record<Scene, Element> = { volcano: "fire", sea: "water", glacier: "ice", storm: "lightning" };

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
    // A maré ocupa duas fileiras inteiras: a contagem aparece só de onde ela vem, e as outras casas mostram para onde vai.
    const start = terrain.of !== "wave" || square?.[0] === (terrain.flow > 0 ? "a" : "h");
    return <Warning of={terrain.of} moves={terrain.in} flow={terrain.of === "wave" ? terrain.flow : 0} counted={start} />;
  }
  return { fire: <Fire />, rock: <Iceberg /> }[terrain.kind];
}

export function TerrainTile({ terrain, square, turned }: { terrain: Terrain; square: string; turned: boolean }) {
  const seen = turned && "flow" in terrain ? { ...terrain, flow: -terrain.flow as 1 | -1 } : terrain;
  return (
    <svg viewBox="0 0 45 45" aria-hidden="true" className="absolute inset-0 size-full overflow-hidden">
      <TerrainShape terrain={seen} square={turned ? mirror(square) : square} />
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

function Iceberg() {
  return (
    <g stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" className={styles.rise}>
      <path d="M3 41l3-15 9-15 13-5 11 13 3 22z" fill="var(--color-ice)" />
      <path d="M15 11l6 11-6 19H3l3-15z" fill="#5aa6d0" />
      <path d="M21 22l12 3 6-6" fill="none" strokeWidth="1.5" />
      <path d="M33 25l-2 16" fill="none" strokeWidth="1.5" />
      <path d="M19 9l8-1 5 6-8 4z" fill="#e9f8ff" stroke="none" />
    </g>
  );
}

const WARNINGS = {
  fire: { element: "fire", color: "var(--color-sun)" },
  rock: { element: "ice", color: "var(--color-ice)" },
  wave: { element: "water", color: "var(--color-water)" },
  bolt: { element: "lightning", color: "var(--color-bolt)" },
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

/** O que prende uma peça que não pode jogar: um bloco de gelo ou faíscas em volta dela. */
export function HeldTile({ by }: { by: "ice" | "lightning" }) {
  return (
    <svg viewBox="0 0 45 45" className="absolute inset-0 size-full">
      {by === "ice" ? (
        <g stroke="var(--color-ink)" strokeWidth="1.6" strokeLinejoin="round">
          <path d="M6 9l10-6 20 3 6 10-3 21-9 6-20-2-7-12z" fill="var(--color-ice)" opacity="0.42" />
          <path d="M6 9l10-6 20 3 6 10-3 21-9 6-20-2-7-12z" fill="none" />
          <path d="M11 14l6-5M12 21l9-9M31 36l5-6" fill="none" stroke="var(--color-paper)" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      ) : (
        <g className={styles.pulse} fill="none" strokeLinejoin="round" strokeLinecap="round">
          {["M4 16l6 3-3 5 6 3", "M41 13l-7 3 4 5-6 4", "M15 5l4 4 4-5 4 5", "M14 41l5-4 4 4 5-5 4 4"].map((d) => (
            <g key={d}>
              <path d={d} stroke="var(--color-ink)" strokeWidth="5" />
              <path d={d} stroke="#b9b2ff" strokeWidth="2.4" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

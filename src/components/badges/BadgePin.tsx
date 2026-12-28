import type { CSSProperties } from "react";
import { GROUPS, type BadgeGroup, type BadgeId } from "@/core/badges/badges";
import { ART } from "./art";
import { dot, INK, PAPER } from "./art/draw";

/** Cada grupo tem a sua forma, para se reconhecer de longe. Todas cabem na grade de 120 x 120. */
const FRAMES: Record<BadgeGroup["id"], string> = {
  road: "M60 6L107 33V87L60 114L13 87V33z",
  play: "M60 7C76 15 92 17 107 17V58C107 86 85 104 60 114C35 104 13 86 13 58V17C28 17 44 15 60 7z",
  tactics: "M60 4L116 60L60 116L4 60z",
  coach: scallops(10),
  time: dot(60, 60, 53),
};

/** Um círculo de ondas, como um selo. */
function scallops(waves: number) {
  const point = (index: number) => {
    const turn = (index / waves) * 2 * Math.PI - Math.PI / 2;
    return `${(60 + 49 * Math.cos(turn)).toFixed(1)} ${(60 + 49 * Math.sin(turn)).toFixed(1)}`;
  };
  return `M${point(0)}${Array.from({ length: waves }, (_, index) => `A17 17 0 0 1 ${point(index + 1)}`).join("")}z`;
}

const GROUP_OF = Object.fromEntries(GROUPS.flatMap(({ id, badges }) => badges.map((badge) => [badge.id, id]))) as Record<
  BadgeId,
  BadgeGroup["id"]
>;

/** O mesmo desenho em tons de verde apagado: dá para ver o que é, e que ainda falta. */
const LOCKED = {
  "--color-ink": "#6f8a7e",
  "--color-paper": "#f3faf5",
  "--color-sun": "#a9c4b6",
  "--color-gold": "#d3e4da",
  "--color-ground": "#9fbcad",
  "--color-board-dark": "#b4cdc0",
  "--color-board-light": "#e4f1e9",
  "--color-water": "#c0d6cb",
  "--color-stone": "#b9cdc2",
  "--color-air": "#deece4",
} as CSSProperties;

/** Um badge. Quem usa escreve o nome ao lado: o desenho é só enfeite para quem usa leitor de tela. */
export function BadgePin({ id, locked = false, className }: { id: BadgeId; locked?: boolean; className?: string }) {
  const { back, scene } = ART[id];
  const frame = FRAMES[GROUP_OF[id]];
  const clip = `badge-${id}`;
  return (
    <svg
      viewBox="-3 -2 128 126"
      aria-hidden="true"
      style={locked ? LOCKED : undefined}
      className={`${locked ? "[&_text]:opacity-80" : ""} ${className ?? ""}`}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <clipPath id={clip}>
        <path d={frame} />
      </clipPath>
      {!locked && <path d={frame} fill={INK} stroke={INK} strokeWidth="5" transform="translate(4 4)" />}
      <path d={frame} fill={back} />
      <g clipPath={`url(#${clip})`} className={id === "collector" && locked ? "opacity-60 grayscale" : undefined}>
        {scene}
      </g>
      <path d={frame} fill="none" stroke={PAPER} strokeWidth="9" />
      <path d={frame} fill="none" stroke={INK} strokeWidth="4" />
    </svg>
  );
}

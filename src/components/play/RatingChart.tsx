"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import type { RatedGame } from "@/core/progress/progress";
import { describeGame } from "./gameText";

const WIDTH = 640;
const HEIGHT = 240;
const LEFT = 52;
const RIGHT = 64;
const TOP = 16;
const BOTTOM = 30;

/** O rating depois de cada partida. A lista de partidas, logo abaixo, traz os mesmos números. */
export function RatingChart({ games }: { games: readonly RatedGame[] }) {
  const [focus, setFocus] = useState<number | null>(null);
  const ratings = games.map(({ rating }) => rating);
  const ticks = ticksFor(Math.min(...ratings), Math.max(...ratings));
  const low = ticks[0];
  const high = ticks[ticks.length - 1];
  const x = (index: number) => LEFT + (index / (games.length - 1)) * (WIDTH - LEFT - RIGHT);
  const y = (rating: number) => TOP + ((high - rating) / (high - low)) * (HEIGHT - TOP - BOTTOM);
  const last = games.length - 1;
  const shown = focus === null ? null : games[Math.min(focus, last)];

  function follow(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const at = ((event.clientX - box.left) / box.width) * WIDTH;
    const index = Math.round(((at - LEFT) / (WIDTH - LEFT - RIGHT)) * last);
    setFocus(Math.min(Math.max(index, 0), last));
  }

  function step(event: KeyboardEvent) {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!move) return;
    event.preventDefault();
    setFocus((index) => Math.min(Math.max((index ?? last) + move, 0), last));
  }

  return (
    <div>
      <p aria-live="polite" className="min-h-7 text-base">
        {shown ? (
          <>
            <strong>{shown.rating}</strong> after game {games.indexOf(shown) + 1}: {describeGame(shown)}
          </>
        ) : (
          <span className="text-ink-soft">Your rating after each game</span>
        )}
      </p>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`Rating over ${games.length} games, from ${ratings[0]} to ${ratings[last]}. Use the arrow keys to read each game.`}
        tabIndex={0}
        className="mt-1 w-full touch-pan-y"
        onPointerMove={follow}
        onPointerDown={follow}
        onPointerLeave={() => setFocus(null)}
        onKeyDown={step}
        onBlur={() => setFocus(null)}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={LEFT} x2={WIDTH - RIGHT} y1={y(tick)} y2={y(tick)} stroke="var(--color-ink)" strokeOpacity={0.15} />
            <text x={LEFT - 8} y={y(tick) + 5} textAnchor="end" fontSize={16} fill="var(--color-ink-soft)">
              {tick}
            </text>
          </g>
        ))}
        <text x={LEFT} y={HEIGHT - 6} fontSize={16} fill="var(--color-ink-soft)">
          Game 1
        </text>
        <text x={WIDTH - RIGHT} y={HEIGHT - 6} textAnchor="end" fontSize={16} fill="var(--color-ink-soft)">
          Game {games.length}
        </text>
        {shown && (
          <line
            x1={x(games.indexOf(shown))}
            x2={x(games.indexOf(shown))}
            y1={TOP}
            y2={HEIGHT - BOTTOM}
            stroke="var(--color-ink)"
          />
        )}
        <polyline
          points={games.map(({ rating }, index) => `${x(index)},${y(rating)}`).join(" ")}
          fill="none"
          stroke="var(--color-ground)"
          strokeWidth={3}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <Dot x={x(last)} y={y(ratings[last])} />
        {shown && <Dot x={x(games.indexOf(shown))} y={y(shown.rating)} />}
        <text x={x(last) + 12} y={y(ratings[last]) + 6} fontSize={18} fontWeight={700} fill="var(--color-ink)">
          {ratings[last]}
        </text>
      </svg>
    </div>
  );
}

function Dot({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r={6} fill="var(--color-ground)" stroke="var(--color-paper)" strokeWidth={2} />;
}

/** De três a cinco linhas em números redondos que cobrem todas as notas. */
function ticksFor(min: number, max: number) {
  const step = [50, 100, 200, 500, 1000].find((size) => (max - min) / size <= 3) ?? 1000;
  const first = Math.floor(min / step) * step;
  const count = Math.max(Math.ceil((max - first) / step), 1);
  return Array.from({ length: count + 1 }, (_, index) => first + index * step);
}

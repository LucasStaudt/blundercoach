"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

/** Largura antes de medir a tela. O desenho usa a largura real, para o texto não encolher no celular. */
const START_WIDTH = 640;
const HEIGHT = 220;
const LEFT = 52;
const RIGHT = 64;
const TOP = 16;
const BOTTOM = 30;

interface RatingPoint {
  rating: number;
  /** O que aconteceu, como "won against Learner". */
  note?: string;
}

interface RatingChartProps {
  points: readonly RatingPoint[];
  /** O que cada ponto é, como "game". */
  unit: string;
  /** O número do primeiro ponto, quando a conta começa depois. */
  first?: number;
}

const DAY = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });

/** Para os pontos que só têm data. */
export function dayOf(at: number) {
  return DAY.format(at);
}

/** Como um rating mudou, ponto a ponto. Um gráfico por modo, sempre com uma linha só. */
export function RatingChart({ points, unit, first = 1 }: RatingChartProps) {
  const [focus, setFocus] = useState<number | null>(null);
  const [width, setWidth] = useState(START_WIDTH);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) => setWidth(Math.max(contentRect.width, LEFT + RIGHT + 1)));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);
  const ratings = points.map(({ rating }) => rating);
  const ticks = ticksFor(Math.min(...ratings), Math.max(...ratings));
  const low = ticks[0];
  const high = ticks[ticks.length - 1];
  const x = (index: number) => LEFT + (index / Math.max(points.length - 1, 1)) * (width - LEFT - RIGHT);
  const y = (rating: number) => TOP + ((high - rating) / (high - low)) * (HEIGHT - TOP - BOTTOM);
  const last = points.length - 1;
  const shown = focus === null ? null : Math.min(focus, last);

  function follow(event: PointerEvent<SVGSVGElement>) {
    const area = event.currentTarget.getBoundingClientRect();
    const at = ((event.clientX - area.left) / area.width) * width;
    const index = Math.round(((at - LEFT) / (width - LEFT - RIGHT)) * last);
    setFocus(Math.min(Math.max(index, 0), last));
  }

  function step(event: KeyboardEvent) {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!move) return;
    event.preventDefault();
    setFocus((index) => Math.min(Math.max((index ?? last) + move, 0), last));
  }

  return (
    <div ref={box}>
      <p aria-live="polite" className="min-h-7 text-base">
        {shown !== null ? (
          <>
            <strong>{ratings[shown]}</strong> after {unit} {shown + first}
            {points[shown].note && `: ${points[shown].note}`}
          </>
        ) : (
          <span className="text-ink-soft">
            After each {unit}. <span className="pointer-coarse:hidden">Point at</span>
            <span className="hidden pointer-coarse:inline">Touch</span> the line to read it.
          </span>
        )}
      </p>
      <svg
        viewBox={`0 0 ${width} ${HEIGHT}`}
        role="img"
        aria-label={`Rating over ${points.length} points, from ${ratings[0]} to ${ratings[last]}. Use the arrow keys to read each ${unit}.`}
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
            <line x1={LEFT} x2={width - RIGHT} y1={y(tick)} y2={y(tick)} stroke="var(--color-ink)" strokeOpacity={0.15} />
            <text x={LEFT - 8} y={y(tick) + 5} textAnchor="end" fontSize={16} fill="var(--color-ink-soft)">
              {tick}
            </text>
          </g>
        ))}
        <text x={LEFT} y={HEIGHT - 6} fontSize={16} fill="var(--color-ink-soft)">
          <tspan className="capitalize">{unit}</tspan> {first}
        </text>
        <text x={width - RIGHT} y={HEIGHT - 6} textAnchor="end" fontSize={16} fill="var(--color-ink-soft)">
          <tspan className="capitalize">{unit}</tspan> {last + first}
        </text>
        {shown !== null && (
          <line
            x1={x(shown)}
            x2={x(shown)}
            y1={TOP}
            y2={HEIGHT - BOTTOM}
            stroke="var(--color-ink)"
          />
        )}
        <polyline
          points={ratings.map((rating, index) => `${x(index)},${y(rating)}`).join(" ")}
          fill="none"
          stroke="var(--color-ground)"
          strokeWidth={3}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <Dot x={x(last)} y={y(ratings[last])} />
        {shown !== null && <Dot x={x(shown)} y={y(ratings[shown])} />}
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

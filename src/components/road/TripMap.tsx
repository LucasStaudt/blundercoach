import { flagOf } from "@/components/town/flag";
import { WORLD_SIZE, type Trip } from "@/core/road/journey";
import styles from "./TripMap.module.css";

const RATIO = 2.3;
/** Nem a viagem mais curta aproxima mais do que isto, para os continentes continuarem reconhecíveis. */
const CLOSEST = 260;
const MARGIN = 1.7;
/** O espaço que a bandeira precisa acima do destino, em centésimos da largura. */
const FLAG_ROOM = 14;
/** Quanto a janela pode passar dos lados do mapa, na mesma medida. */
const EDGE = 9;

/** A viagem no mapa-múndi, de um alfinete ao outro. */
export function TripMap({ trip: { from, to, host } }: { trip: Trip }) {
  const apart = [Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1])];
  const width = Math.max(
    Math.min(WORLD_SIZE.width, Math.max(CLOSEST, apart[0] * MARGIN, apart[1] * MARGIN * RATIO)),
    // De um lado do mundo ao outro, a bandeira e o ponto de partida precisam caber juntos.
    apart[1] / (1 / RATIO - (FLAG_ROOM + 3) / 100),
  );
  const height = width / RATIO;
  const unit = width / 100;
  // Perto da borda do mapa, a janela passa um pouco dela, para o alfinete e a bandeira caberem.
  const spare = WORLD_SIZE.width - width;
  const left = spare < 0 ? spare / 2 : clamp((from[0] + to[0] - width) / 2, -EDGE * unit, spare + EDGE * unit);
  const center = clamp((from[1] + to[1] - height) / 2, 0, Math.max(0, WORLD_SIZE.height - height));
  const top = Math.min(center, to[1] - FLAG_ROOM * unit);
  const middle = [(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - Math.hypot(...apart) * 0.18];
  const flag = flagOf(host);
  return (
    <svg
      viewBox={`${left} ${top} ${width} ${height}`}
      aria-hidden="true"
      className="rounded-lg border border-ink/15 mb-4 w-full bg-board-dark"
    >
      <image href="/world.svg" width={WORLD_SIZE.width} height={WORLD_SIZE.height} />
      <path
        d={`M${from}Q${middle} ${to}`}
        pathLength={1}
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth={unit * 0.9}
        strokeLinecap="round"
        className={styles.route}
      />
      <circle cx={from[0]} cy={from[1]} r={unit * 1.3} fill="var(--color-gold)" stroke="var(--color-ink)" strokeWidth={unit * 0.5} />
      <g transform={`translate(${to}) scale(${unit})`} stroke="var(--color-ink)" strokeWidth={0.5}>
        <path d="M0 0V-10" strokeWidth={0.9} />
        <circle r={1.3} fill="var(--color-sun)" />
        <rect y={-10.5} width={8} height={6} fill="var(--color-paper)" />
        {flag && <image href={flag} y={-10.5} width={8} height={6} preserveAspectRatio="xMidYMid slice" />}
        <rect y={-10.5} width={8} height={6} fill="none" />
      </g>
    </svg>
  );
}

function clamp(value: number, least: number, most: number) {
  return Math.min(Math.max(value, least), most);
}

import type { MouseEvent } from "react";
import { COUNTRIES } from "@/core/road/countries";
import { countryAt, spotOf, WORLD_SIZE } from "@/core/road/journey";

/** O mapa-múndi para escolher o país com um toque. Pelo teclado, a lista ao lado faz o mesmo. */
export function CountryMap({ country, onChoose, options = COUNTRIES }: { country: string; options?: readonly string[]; onChoose: (country: string) => void }) {
  const spot = spotOf(country);
  function choose(event: MouseEvent<SVGSVGElement>) {
    const { left, top, width } = event.currentTarget.getBoundingClientRect();
    const scale = WORLD_SIZE.width / width;
    onChoose(countryAt([(event.clientX - left) * scale, (event.clientY - top) * scale], options));
  }
  return (
    <svg
      viewBox={`0 0 ${WORLD_SIZE.width} ${WORLD_SIZE.height}`}
      aria-hidden="true"
      onClick={choose}
      className="mt-1 block w-full cursor-pointer outline-2 outline-ink bg-board-dark"
    >
      <image href="/world.svg" width={WORLD_SIZE.width} height={WORLD_SIZE.height} />
      {options.map((code) => {
        const [x, y] = spotOf(code)!;
        return <circle key={code} cx={x} cy={y} r={3.2} fill="var(--color-ground)" />;
      })}
      {spot && (
        <g transform={`translate(${spot})`} stroke="var(--color-ink)" strokeWidth={5} strokeLinejoin="round">
          <path d="M0 0L-15 -30A17 17 0 1 1 15 -30Z" fill="var(--color-sun)" />
          <circle cy={-37} r={5} fill="var(--color-paper)" strokeWidth={3} />
        </g>
      )}
    </svg>
  );
}

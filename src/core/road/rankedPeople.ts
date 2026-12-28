import type { PersonId } from "./people";
import type { Title } from "./titles";

/** De onde a pessoa é: em que lista ela entra primeiro. */
export type Home = "city" | "region" | "country" | "world" | "galaxy";

interface RankedPerson {
  home: Home;
  /** O rating a partir de cada capítulo. Vale o do último capítulo que já chegou. */
  ratings: Readonly<Record<number, number>>;
  /** Título é para sempre: quem já teve rating maior continua com as letras. */
  letters?: Title["letters"];
}

/**
 * Quem está nas listas. Quem a pessoa vence num capítulo fica abaixo dela no seguinte. As lendas de
 * tinta não entram: o rating só foi inventado muito depois delas.
 */
export const RANKED: Partial<Record<PersonId, RankedPerson>> = {
  victor: { home: "region", ratings: { 1: 580, 2: 1120, 3: 1540, 4: 2240, 5: 2440, 6: 2540 } },
  kid: { home: "city", ratings: { 1: 480, 2: 610, 3: 790, 4: 930 } },
  bishop: { home: "city", ratings: { 1: 640, 2: 700 } },
  master: { home: "city", ratings: { 1: 1090 } },
  speed: { home: "city", ratings: { 1: 990, 3: 1560 } },
  theory: { home: "city", ratings: { 1: 1240 } },
  champion: { home: "city", ratings: { 1: 1590 } },
  gwen: { home: "region", ratings: { 1: 1180, 3: 1580 } },
  tom: { home: "region", ratings: { 1: 1040, 3: 1550 } },
  carl: { home: "region", ratings: { 1: 980, 4: 2260 } },
  kit: { home: "region", ratings: { 1: 900, 3: 1540, 4: 2280 } },
  presto: { home: "country", ratings: { 1: 1990 }, letters: "NM" },
  penny: { home: "country", ratings: { 1: 2190 }, letters: "NM" },
  vance: { home: "country", ratings: { 1: 2290 }, letters: "FM" },
  hugo: { home: "world", ratings: { 1: 2560 } },
  bea: { home: "world", ratings: { 1: 2610 } },
  decimal: { home: "world", ratings: { 1: 2735 } },
  fortuna: { home: "world", ratings: { 1: 2750 } },
  sylvie: { home: "world", ratings: { 1: 2795 } },
  scout: { home: "galaxy", ratings: { 1: 2890 } },
  inspector: { home: "galaxy", ratings: { 1: 2940 } },
  overlord: { home: "galaxy", ratings: { 1: 2990 } },
};

export function ratingIn({ ratings }: RankedPerson, chapter: number) {
  const since = Object.keys(ratings).map(Number).filter((from) => from <= chapter);
  return ratings[Math.max(...since)];
}

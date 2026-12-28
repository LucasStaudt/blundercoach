import atlas from "./atlas.json";
import { NO_COUNTRY } from "./countries";

/** Um lugar no mapa-múndi, nas unidades de public/world.svg. */
export type Spot = readonly [x: number, y: number];
export const WORLD_SIZE = { width: 1000, height: 392 };

const ATLAS = atlas as Record<string, number[]>;
/** O campeonato nacional foi parar aqui, por engano. Quem já é daqui vai para o outro. */
const WINTER_HOSTS = ["IS", "FI", "NO", "SE", "CA", "DK"];

export function destinations(home: string) {
  return WINTER_HOSTS.filter(code => code !== home).slice(0, 5);
}

export function spotOf(country: string): Spot | null {
  const place = ATLAS[country];
  return place ? [place[0], place[1]] : null;
}

/** O país mais perto de um ponto do mapa. */
export function countryAt([x, y]: Spot, options: readonly string[] = Object.keys(ATLAS)) {
  const away = (code: string) => Math.hypot(ATLAS[code][0] - x, ATLAS[code][1] - y);
  return options.reduce((best, code) => (away(code) < away(best) ? code : best));
}

/** A bandeira do mastro: a da pessoa, menos quando ela viaja para fora. */
export function hostOf(chapter: number, country: string, choice?: string) {
  if (chapter !== 3) return country;
  const options = destinations(country);
  return choice && options.includes(choice) ? choice : options[0];
}

export interface Trip {
  from: Spot;
  to: Spot;
  /** Quem recebe, para a bandeira no fim da viagem. */
  host: string;
}

/** A viagem que abre um capítulo. Sem país, não há de onde sair. */
export function tripTo(chapter: number, country: string, choice?: string): Trip | null {
  const home = spotOf(country);
  if (country === NO_COUNTRY || !home) return null;
  const abroad = hostOf(3, country, choice);
  const [, , x, y] = ATLAS[country];
  switch (chapter) {
    case 2:
      return { from: home, to: [x, y], host: country };
    case 3:
      return { from: home, to: spotOf(abroad)!, host: abroad };
    case 4:
      return { from: spotOf(abroad)!, to: home, host: country };
    default:
      return null;
  }
}

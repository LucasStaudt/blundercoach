import type { DuelId } from "../chess/duel";
import type { PersonId } from "./people";
import type { Road } from "./road";

/** Quem joga um torneio. "you" é a pessoa. */
export type EntrantId = "you" | PersonId;
/** Os pontos do primeiro da dupla: vitória, empate ou derrota. */
type Score = 1 | 0.5 | 0;

export interface Pairing {
  players: readonly [EntrantId, EntrantId];
  /** Como a partida termina. A da pessoa só entra na tabela depois de jogada. */
  score: Score;
}

export interface Standing {
  id: EntrantId;
  points: number;
  /** A soma dos pontos de quem ela enfrentou, que desempata, como nos torneios suíços. */
  tiebreak: number;
}

/**
 * Um torneio suíço de três rodadas e oito inscritos. A mesa 1 é sempre a da pessoa, contra o rival do
 * duelo da vez. Quem perde o duelo joga de novo, então ela chega à rodada seguinte com todos os pontos,
 * e os outros resultados podem ser fixos.
 */
export interface Tournament {
  duels: readonly DuelId[];
  title: string;
  welcome: string;
  /** O que a folha diz no fim. */
  champion: string;
  trophy: string;
  /** Mostra a bandeira de cada um. */
  flags?: boolean;
  /** A ordem de inscrição, que vale enquanto todos têm os mesmos pontos. */
  entrants: readonly EntrantId[];
  rounds: readonly (readonly Pairing[])[];
}

const REGIONAL: Tournament = {
  duels: ["speed", "theory", "champion"],
  title: "Regional tournament",
  champion: "Regional champion!",
  trophy: "Three wins, a trophy and an open ticket. You can now visit any country and return whenever you like.",
  welcome: "Eight players, three rounds. Win all three games to earn the regional trophy and an open ticket to travel the world.",
  entrants: ["champion", "theory", "speed", "gwen", "carl", "tom", "kit", "you"],
  rounds: [
    [
      { players: ["you", "speed"], score: 1 },
      { players: ["champion", "kit"], score: 1 },
      { players: ["theory", "carl"], score: 1 },
      { players: ["gwen", "tom"], score: 0.5 },
    ],
    [
      { players: ["you", "theory"], score: 1 },
      { players: ["champion", "gwen"], score: 1 },
      { players: ["speed", "tom"], score: 1 },
      { players: ["kit", "carl"], score: 0.5 },
    ],
    [
      { players: ["you", "champion"], score: 1 },
      { players: ["theory", "speed"], score: 1 },
      { players: ["gwen", "carl"], score: 1 },
      { players: ["tom", "kit"], score: 0.5 },
    ],
  ],
};

const NATIONAL: Tournament = {
  duels: ["presto", "penny", "vance"],
  title: "National championship",
  champion: "National champion!",
  trophy: "Three wins out of three. The national trophy is yours, and so is its fanfare.",
  welcome: "Eight players, three rounds, no roof problems. A win is worth one point, a draw half a point. Win your game to move on to the next round.",
  entrants: ["vance", "penny", "presto", "gwen", "speed", "tom", "victor", "you"],
  rounds: [
    [
      { players: ["you", "presto"], score: 1 },
      { players: ["vance", "victor"], score: 1 },
      { players: ["penny", "tom"], score: 1 },
      { players: ["gwen", "speed"], score: 1 },
    ],
    [
      { players: ["you", "penny"], score: 1 },
      { players: ["vance", "gwen"], score: 1 },
      { players: ["presto", "speed"], score: 1 },
      { players: ["victor", "tom"], score: 0.5 },
    ],
    [
      { players: ["you", "vance"], score: 1 },
      { players: ["gwen", "penny"], score: 1 },
      { players: ["presto", "victor"], score: 0.5 },
      { players: ["tom", "speed"], score: 1 },
    ],
  ],
};

const WORLD: Tournament = {
  duels: ["decimal", "fortuna", "sylvie"],
  flags: true,
  title: "World championship",
  champion: "World champion!",
  trophy: "Three wins out of three. The best player on the planet is you.",
  welcome: "Eight players from around the world, three rounds, one planet. Win your game to move on to the next round. Please don't feed the sponsor.",
  entrants: ["sylvie", "fortuna", "decimal", "bea", "hugo", "kit", "carl", "you"],
  rounds: [
    [
      { players: ["you", "decimal"], score: 1 },
      { players: ["sylvie", "hugo"], score: 1 },
      { players: ["fortuna", "carl"], score: 1 },
      { players: ["bea", "kit"], score: 1 },
    ],
    [
      { players: ["you", "fortuna"], score: 1 },
      { players: ["sylvie", "bea"], score: 1 },
      { players: ["decimal", "carl"], score: 1 },
      { players: ["hugo", "kit"], score: 0.5 },
    ],
    [
      { players: ["you", "sylvie"], score: 1 },
      { players: ["fortuna", "bea"], score: 0.5 },
      { players: ["decimal", "kit"], score: 0.5 },
      { players: ["carl", "hugo"], score: 1 },
    ],
  ],
};

export const TOURNAMENTS: Partial<Record<number, Tournament>> = { 2: REGIONAL, 3: NATIONAL, 4: WORLD };

/** Quantas rodadas já terminaram, de 0 a 3. */
export function hasTravelPass(road: Road) {
  return REGIONAL.duels.every(id => road.won.includes(id));
}

export function roundsPlayed({ duels }: Tournament, road: Road) {
  return duels.filter((duel) => road.won.includes(duel)).length;
}

/** Em que torneio e em que rodada este duelo é jogado, contando a partir de 1. */
export function roundOf(duel: DuelId) {
  const tournament = Object.values(TOURNAMENTS).find((option) => option?.duels.includes(duel));
  return tournament ? { tournament, round: tournament.duels.indexOf(duel) + 1 } : null;
}

/** A classificação depois de tantas rodadas, do primeiro ao último. */
export function standingsAfter({ entrants, rounds: all }: Tournament, rounds: number): Standing[] {
  const games = all.slice(0, rounds).flat();
  const pointsOf = (id: EntrantId) =>
    games.reduce((total, { players, score }) => total + (players[0] === id ? score : players[1] === id ? 1 - score : 0), 0);
  const rivalsOf = (id: EntrantId) =>
    games.flatMap(({ players }) => (players.includes(id) ? players.filter((player) => player !== id) : []));

  return entrants.map((id) => ({
    id,
    points: pointsOf(id),
    tiebreak: rivalsOf(id).reduce((total, rival) => total + pointsOf(rival), 0),
  })).sort((a, b) => b.points - a.points || b.tiebreak - a.tiebreak);
}

/** Meio ponto se escreve ½, como nas tabelas de torneio. */
export function writePoints(points: number) {
  const whole = Math.floor(points);
  if (whole === points) return String(whole);
  return whole ? `${whole}½` : "½";
}

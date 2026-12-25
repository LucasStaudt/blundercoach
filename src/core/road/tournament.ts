import type { DuelId } from "../chess/duel";
import { CHAPTERS, type Road } from "./road";

/** Quem joga o torneio. "you" é a pessoa. */
export type EntrantId = "you" | "champion" | "theory" | "speed" | "gwen" | "carl" | "tom" | "kit";
/** Os pontos do primeiro da dupla: vitória, empate ou derrota. */
export type Score = 1 | 0.5 | 0;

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
 * O torneio regional: suíço, três rodadas, oito inscritos. A mesa 1 é sempre a da pessoa, contra o rival
 * do duelo da vez. Quem perde o duelo joga de novo, então ela chega à rodada seguinte com todos os pontos,
 * e os outros resultados podem ser fixos.
 */
export const ROUNDS: readonly (readonly Pairing[])[] = [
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
];

/** A ordem de inscrição, que vale enquanto todos têm os mesmos pontos. */
export const ENTRANTS: readonly EntrantId[] = ["champion", "theory", "speed", "gwen", "carl", "tom", "kit", "you"];

const TOURNAMENT_CHAPTER = 2;
const DUELS = CHAPTERS[TOURNAMENT_CHAPTER - 1];

/** Quantas rodadas já terminaram, de 0 a 3. */
export function roundsPlayed(road: Road) {
  return DUELS.filter((duel) => road.won.includes(duel)).length;
}

/** Em que rodada este duelo é jogado, de 1 a 3. Fora do torneio, 0. */
export function roundOf(duel: DuelId) {
  return DUELS.findIndex((id) => id === duel) + 1;
}

/** A classificação depois de tantas rodadas, do primeiro ao último. */
export function standingsAfter(rounds: number): Standing[] {
  const games = ROUNDS.slice(0, rounds).flat();
  const pointsOf = (id: EntrantId) =>
    games.reduce((total, { players, score }) => total + (players[0] === id ? score : players[1] === id ? 1 - score : 0), 0);
  const rivalsOf = (id: EntrantId) =>
    games.flatMap(({ players }) => (players.includes(id) ? players.filter((player) => player !== id) : []));

  return ENTRANTS.map((id) => ({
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

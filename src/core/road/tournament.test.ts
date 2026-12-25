import { describe, expect, it } from "vitest";
import { DUEL_IDS } from "../chess/duel";
import { BOARDS } from "./map";
import { peopleIn, talkWith } from "./people";
import { CHAPTERS, type Road } from "./road";
import { STORY } from "./story";
import { ENTRANTS, ROUNDS, roundsPlayed, standingsAfter, writePoints } from "./tournament";

const roadAfter = (rounds: number): Road => ({ hero: null, won: DUEL_IDS.slice(0, 3 + rounds) });
const total = (rounds: number) => standingsAfter(rounds).reduce((sum, { points }) => sum + points, 0);

describe("torneio regional", () => {
  it("põe todo mundo para jogar uma vez por rodada, sem repetir adversário", () => {
    const met = new Set<string>();
    for (const round of ROUNDS) {
      expect(round).toHaveLength(BOARDS.length);
      expect(round.flatMap(({ players }) => players).sort()).toEqual([...ENTRANTS].sort());
      for (const { players } of round) {
        const pair = [...players].sort().join();
        expect(met.has(pair)).toBe(false);
        met.add(pair);
      }
    }
  });

  it("na mesa 1, segue os duelos do capítulo", () => {
    expect(ROUNDS.map(([{ players }]) => players)).toEqual(CHAPTERS[1].map((duel) => ["you", STORY[duel].rival]));
    expect(ROUNDS.every(([{ score }]) => score === 1)).toBe(true);
  });

  it("dá quatro pontos por rodada e chega à final com as duas empatadas", () => {
    expect([0, 1, 2, 3].map(total)).toEqual([0, 4, 8, 12]);
    const [first, second, third] = standingsAfter(2);
    expect([first.id, second.id].sort()).toEqual(["champion", "you"]);
    expect([first.points, second.points]).toEqual([2, 2]);
    expect(third.points).toBeLessThan(2);
  });

  it("emparelha quem tem pontos parecidos, como num suíço", () => {
    ROUNDS.forEach((round, index) => {
      const points = new Map(standingsAfter(index).map(({ id, points }) => [id, points]));
      for (const { players: [a, b] } of round) expect(Math.abs(points.get(a)! - points.get(b)!)).toBeLessThanOrEqual(0.5);
    });
  });

  it("termina na ordem que as falas contam", () => {
    expect(standingsAfter(3).map(({ id }) => id)).toEqual(["you", "champion", "theory", "gwen", "speed", "tom", "kit", "carl"]);
  });

  it("conta as rodadas pelos duelos vencidos, até com o progresso fora de ordem", () => {
    expect([0, 1, 2, 3].map((rounds) => roundsPlayed(roadAfter(rounds)))).toEqual([0, 1, 2, 3]);
    expect(roundsPlayed({ hero: null, won: ["kid"] })).toBe(0);
  });

  it("tem todo mundo no salão, com alguma coisa a dizer em cada rodada", () => {
    for (const rounds of [0, 1, 2, 3]) {
      const road = roadAfter(rounds);
      const people = peopleIn("hall", road);
      // Os sete adversários e o árbitro. Na final, mais dois da praça.
      expect(people).toHaveLength(rounds < 2 ? 8 : 10);
      // Ninguém fica em dois lugares ao mesmo tempo.
      expect(peopleIn("town", road).filter(({ id }) => people.some((person) => person.id === id))).toEqual([]);
      expect(new Set(people.map(({ cell }) => cell.join())).size).toBe(people.length);
      for (const { id } of people) expect(talkWith(id, road).lines.length).toBeGreaterThan(0);
    }
  });

  it("escreve meio ponto como nas tabelas", () => {
    expect([0, 0.5, 1, 1.5, 3].map(writePoints)).toEqual(["0", "½", "1", "1½", "3"]);
  });
});

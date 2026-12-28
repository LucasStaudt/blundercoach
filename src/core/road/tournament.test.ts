import { describe, expect, it } from "vitest";
import { DUEL_IDS, type StoryDuelId } from "../chess/duel";
import { BOARDS } from "./map";
import { peopleIn } from "./residents";
import { chapterOfDuel, type Road } from "./road";
import { STORY } from "./story";
import { roundOf, roundsPlayed, standingsAfter, TOURNAMENTS, writePoints, type Tournament } from "./tournament";

const roadBefore = (duel: StoryDuelId): Road => ({ hero: null, won: DUEL_IDS.slice(0, DUEL_IDS.indexOf(duel)) });
const total = (tournament: Tournament, rounds: number) =>
  standingsAfter(tournament, rounds).reduce((sum, { points }) => sum + points, 0);
const finalOrder = (chapter: number) => standingsAfter(TOURNAMENTS[chapter]!, 3).map(({ id }) => id);

describe.each([2, 3, 4])("torneio do capítulo %i", (chapter) => {
  const tournament = TOURNAMENTS[chapter]!;
  const { rounds, entrants, duels } = tournament;

  it("põe todo mundo para jogar uma vez por rodada, sem repetir adversário", () => {
    const met = new Set<string>();
    for (const round of rounds) {
      expect(round).toHaveLength(BOARDS.length);
      expect(round.flatMap(({ players }) => players).sort()).toEqual([...entrants].sort());
      for (const { players } of round) {
        const pair = [...players].sort().join();
        expect(met.has(pair)).toBe(false);
        met.add(pair);
      }
    }
  });

  it("na mesa 1, segue os duelos do capítulo", () => {
    expect(duels).toEqual(DUEL_IDS.filter((duel) => chapterOfDuel(duel) === chapter));
    expect(rounds.map(([{ players }]) => players)).toEqual(duels.map((duel) => ["you", STORY[duel].rival]));
    expect(rounds.every(([{ score }]) => score === 1)).toBe(true);
    expect(duels.map((duel) => roundOf(duel)?.round)).toEqual([1, 2, 3]);
  });

  it("dá quatro pontos por rodada e chega à final com os dois empatados", () => {
    expect([0, 1, 2, 3].map((played) => total(tournament, played))).toEqual([0, 4, 8, 12]);
    const [first, second, third] = standingsAfter(tournament, 2);
    expect([first.id, second.id].sort()).toEqual([STORY[duels[2]].rival, "you"].sort());
    expect([first.points, second.points]).toEqual([2, 2]);
    expect(third.points).toBeLessThan(2);
  });

  it("emparelha quem tem pontos parecidos, como num suíço", () => {
    rounds.forEach((round, index) => {
      const points = new Map(standingsAfter(tournament, index).map(({ id, points }) => [id, points]));
      for (const { players: [a, b] } of round) expect(Math.abs(points.get(a)! - points.get(b)!)).toBeLessThanOrEqual(1);
    });
  });

  it("traz os sete adversários e o árbitro, e a praça para a final", () => {
    expect(duels.map((duel) => peopleIn("hall", roadBefore(duel as StoryDuelId), chapter).length)).toEqual([8, 8, 10]);
    expect(duels.map((duel) => roundsPlayed(tournament, roadBefore(duel as StoryDuelId)))).toEqual([0, 1, 2]);
  });
});

describe("tabelas", () => {
  it("terminam na ordem que as falas contam", () => {
    expect(finalOrder(2)).toEqual(["you", "champion", "theory", "gwen", "speed", "tom", "kit", "carl"]);
    expect(finalOrder(3)).toEqual(["you", "vance", "gwen", "presto", "tom", "penny", "victor", "speed"]);
    expect(finalOrder(4)).toEqual(["you", "sylvie", "fortuna", "decimal", "bea", "kit", "carl", "hugo"]);
  });

  it("não têm rodada para um duelo de fora", () => {
    expect(roundOf("kid")).toBeNull();
    expect(roundOf("overlord")).toBeNull();
  });

  it("escrevem meio ponto como nas tabelas", () => {
    expect([0, 0.5, 1, 1.5, 3].map(writePoints)).toEqual(["0", "½", "1", "1½", "3"]);
  });
});

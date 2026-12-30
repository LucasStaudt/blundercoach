import { describe, expect, it } from "vitest";
import { DUEL_IDS, type StoryDuelId } from "../chess/duel";
import { BOARDS } from "./map";
import { peopleIn } from "./residents";
import { seedFor } from "./field";
import { talkWith, personIn } from "./people";
import { standingOf } from "./rankings";
import { enterEvent, formatOf, goldOf, purse, finishDuel, parseRoad, mergeRoad, ratingOf, nextDuel, chapterOfDuel, type Road } from "./road";
import { STORY } from "./story";
import { lostTournament, roundOf, roundsPlayed, standingsAfter, TOURNAMENTS, writePoints, type Tournament } from "./tournament";

const roadBefore = (duel: StoryDuelId): Road => ({ hero: null, won: DUEL_IDS.slice(0, DUEL_IDS.indexOf(duel)) });
const total = (tournament: Tournament, rounds: number) =>
  standingsAfter(tournament, rounds).reduce((sum, { points }) => sum + points, 0);
const finalOrder = (chapter: number) => standingsAfter(TOURNAMENTS[chapter]!, 3).map(({ id }) => id);

describe.each([2, 3, 4])("torneio do capítulo %i", (chapter) => {
  const tournament = TOURNAMENTS[chapter]!;
  const { rounds, entrants, duels } = tournament;

  it("reserves grandmasters for the world event even for small federations", () => {
    for (const country of ["BR", "US", ""]) {
      const field = entrants.flatMap(id => id === "you" ? [] : [
        seedFor(tournament,id,country) ?? {name:personIn(id,chapter).name, ...standingOf(id,chapter)!}
      ]);
      expect(new Set(field.map(player => player.name)).size).toBe(7);
      expect(field.filter(player => player.letters === "GM").length).toBe(chapter === 4 ? 7 : 0);
      if (chapter === 2) expect(Math.max(...field.map(player => player.rating))).toBeLessThan(1600);
      if (chapter === 3) {
        expect(field[2].rating).toBe(1780);
        if (country === "BR") expect(field.slice(0,2).map(player => player.rating)).toEqual([2290,2187]);
      }
    }
  });

  it("locks the format after round one and pays only improvements", () => {
    const start = roadBefore(duels[0] as StoryDuelId);
    const balance = goldOf(start);
    let road = enterEvent(start,duels[0],"open",1);
    road = parseRoad(finishDuel(road,duels[0],"win",2));
    expect(formatOf(road,duels[1])).toBe("open");
    expect(enterEvent(road,duels[0],"story",3)).toBe(road);
    road = finishDuel(road,duels[1],"win",4);
    road = finishDuel(road,duels[2],"loss",5);
    const place = standingsAfter(tournament,3,road).findIndex(row=>row.id==="you")+1;
    expect(goldOf(road)).toBe(balance+purse(duels[0],place));
    const retry = parseRoad(enterEvent(road,duels[0],"story",6));
    expect(formatOf(retry,duels[0])).toBe("story");
    expect(goldOf(retry)).toBe(goldOf(road));
    const winner = duels.reduce((run,id,i)=>finishDuel(run,id,"win",7+i), retry);
    expect(goldOf(mergeRoad(winner,road))).toBe(balance+purse(duels[0],1));
  });

  it("scores all results and restarts only a lost tournament", () => {
    for (let n = 0; n < 27; n++) {
      let road = roadBefore(duels[0] as StoryDuelId);
      let points = 0;
      for (const [index, id] of duels.entries()) {
        const result = Math.floor(n / 3 ** index) % 3;
        points += result / 2;
        expect(nextDuel(road)).toBe(id);
        expect(talkWith(STORY[id].rival,road,chapter).challenge).toBe(id);
        const before = road;
        road = mergeRoad(parseRoad(finishDuel(road,id,(["loss","draw","win"] as const)[result],index+1)),before);
        if (!result) expect(ratingOf(road)).toBe(ratingOf(before)-20);
        expect(standingsAfter(tournament,index+1,road).find(row => row.id === "you")?.points).toBe(points);
      }
      const champion = standingsAfter(tournament,3,road)[0].id === "you";
      expect(nextDuel(road) !== duels[0]).toBe(champion);
      expect(lostTournament(tournament,road)).toBe(!champion);
      if (!champion) {
        const retry = finishDuel(road,duels[0],"draw",4);
        expect(nextDuel(retry)).toBe(duels[1]);
        expect(lostTournament(tournament,retry)).toBe(false);
        expect(standingsAfter(tournament,1,retry).find(row => row.id === "you")?.points).toBe(0.5);
      }
    }
  });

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
    expect(finalOrder(4)).toEqual(["you", "sylvie", "victor", "decimal", "bea", "kit", "carl", "hugo"]);
  });

  it("não têm rodada para um duelo de fora", () => {
    expect(roundOf("kid")).toBeNull();
    expect(roundOf("overlord")).toBeNull();
  });

  it("escrevem meio ponto como nas tabelas", () => {
    expect([0, 0.5, 1, 1.5, 3].map(writePoints)).toEqual(["0", "½", "1", "1½", "3"]);
  });
});

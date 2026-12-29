import { describe, expect, it } from "vitest";
import { DUEL_IDS, DUELS, duelResultOf, SIDE_DUEL_IDS, SURVIVE_MOVES } from "../chess/duel";
import { createGame, parseEngineMove, playMove } from "../chess/game";
import { CHARACTERS } from "./looks";
import { bundledRatings, projectedPlace, climbOf, LIST_SIZE, placeOf, scopesIn, standingOf, topOf, yourPlace } from "./rankings";
import { canPlay, chapterOf, chapterOfDuel, EMPTY_ROAD, nextDuel, nextStop, parseRoad, ratingOf, storyWins, winDuel, winsIn, type Road } from "./road";
import { STORY } from "./story";
import { titleAfter, titleAt, TITLES } from "./titles";

const roadAfter = (wins: number): Road => ({ hero: {country:"BR",name:"Sam",look:CHARACTERS[0].look}, won: DUEL_IDS.slice(0, wins) });
const climbs = DUEL_IDS.map((id, index) => climbOf(id, roadAfter(index), roadAfter(index + 1), chapterOfDuel(id))!);

describe("listas", () => {
  it("keeps source names, scores and ties intact and never invents missing places", () => {
    const ratings = bundledRatings("BR");
    for (const scope of ["country","world"] as const) {
      const rows = ratings[scope];
      expect(topOf(scope, roadAfter(6), 3).map(p => [p.name,p.rating]))
        .toEqual(rows.map(p => [p.name,p.rating]));
      expect(projectedPlace(rows, rows.at(-1)!.rating)).toBeNull();
    }
    const tied = [{name:"A",rating:2200},{name:"B",rating:2200},{name:"C",rating:2100}];
    expect(projectedPlace(tied,2200)).toBe(3);
    expect(projectedPlace([],3000)).toBeNull();
    expect(topOf("country", roadAfter(8), 3, {...ratings,country:tied}).map(p=>p.id))
      .toEqual(["fide:0","fide:1","you","fide:2"]);
    expect(tied).toHaveLength(3);
  });

  it("têm cem nomes diferentes, em ordem, e a pessoa no máximo uma vez", () => {
    for (let wins = 0; wins <= DUEL_IDS.length; wins++) {
      const road = roadAfter(wins);
      for (const scope of scopesIn(chapterOf(road))) {
        const list = topOf(scope, road, chapterOf(road));
        expect(list).toHaveLength(LIST_SIZE);
        expect(new Set(list.map(({ id }) => id)).size).toBe(LIST_SIZE);
        expect(list.map(({ rating }) => rating)).toEqual(list.map(({ rating }) => rating).sort((a, b) => b - a));
      }
    }
  });

  it("tracks progress against classical ratings, including gaps between lists", () => {
    expect(yourPlace(EMPTY_ROAD, 1)).toBeNull();
    for (const [index, { moves }] of climbs.slice(0, 12).entries()) {
      expect(climbs[index].to).toBeGreaterThan(climbs[index].from);
      for (const { before = LIST_SIZE + 1, after } of moves) expect(after).toBeLessThan(before);
    }
    expect(climbs[5].moves.at(-1)).toMatchObject({ scope: "region", after: 1 });
    expect(climbs[6].moves).toEqual([]);
    expect(climbs[7].moves.at(-1)).toMatchObject({ scope: "country", after: 65 });
    expect(climbs[11].moves).toMatchObject([{ scope: "country", after: 1 }, { scope: "world", after: 2 }]);
    expect(climbs[12].moves).toMatchObject([{ scope: "world", after: 1 }]);
    expect(climbs[17].moves).toMatchObject([{ scope: "galaxy", after: 1 }]);
  });

  it("ninguém que a pessoa passou volta a ficar na frente em outro capítulo", () => {
    for (const [index, id] of DUEL_IDS.entries()) {
      const road = roadAfter(index + 1);
      const { scope, place } = yourPlace(road, chapterOfDuel(id))!;
      const later = topOf(scope, road, chapterOf(road)).findIndex((entry) => entry.id === "you") + 1;
      expect(later, id).toBeLessThanOrEqual(place);
    }
  });

  it("dão a cada rival o lugar que as falas contam", () => {
    expect(placeOf("master", EMPTY_ROAD, 1)).toEqual({ scope: "city", place: 3 });
    expect(placeOf("champion", EMPTY_ROAD, 2)).toEqual({ scope: "region", place: 1 });
    expect(placeOf("vance", EMPTY_ROAD, 2)).toBeNull();
    expect(placeOf("sylvie", EMPTY_ROAD, 1)).toBeNull();
    expect(placeOf("philidor", roadAfter(12), 5)).toBeNull();
    expect(standingOf("vendor", 1)).toBeNull();
    expect(standingOf("overlord", 6)?.letters).toBeUndefined();
  });
});

describe("títulos", () => {
  it("vêm um de cada vez, e do Expert ao GM em vitórias seguidas", () => {
    expect(climbs.map(({ title }) => title?.letters ?? title?.name ?? "")).toEqual([
      "Park player", "", "", "Club player", "", "", "Expert", "NM", "FM", "IM", "GM", "", "", "", "", "", "", "",
    ]);
    expect(titleAt(0)).toBe(TITLES[0]);
    expect(titleAfter(titleAt(3000))).toBeNull();
  });
});

describe("simultânea", () => {
  it("abre depois da primeira vitória, mas a seta continua apontando para Bishop", () => {
    expect(canPlay(EMPTY_ROAD, "simul")).toBe(false);
    expect(nextStop(EMPTY_ROAD)).toBe("kid");
    const one = roadAfter(1);
    expect([nextStop(one), nextDuel(one), canPlay(one, "bishop")]).toEqual(["bishop", "bishop", true]);
    expect(nextStop(roadAfter(2))).toBe("master");
    const both = winDuel(one, "simul");
    expect([nextStop(both), storyWins(both), winsIn(1, both), chapterOf(both)]).toEqual(["bishop", 1, 1, 1]);
  });

  it("não baixa o rating de quem joga tarde e sobrevive ao que está salvo", () => {
    const late = winDuel(roadAfter(8), "simul");
    expect(ratingOf(late)).toBe(ratingOf(roadAfter(8)));
    expect(climbOf("simul", roadAfter(8), late, 3)).toBeNull();
    expect(parseRoad({ won: ["simul", "kid", "dragon"] }).won).toEqual(["kid", "simul"]);
    expect(SIDE_DUEL_IDS.every((id) => STORY[id])).toBe(true);
  });

  it("vence quem aguenta até a última resposta dela ou empata, e perde quem leva mate", () => {
    const duel = DUELS.simul;
    let game = createGame(duel.start);
    const shuffle = ["e1d1", "b8c6", "d1e1", "c6b8"];
    // As três repetições empatam antes dos quinze lances, e empate serve.
    for (const move of shuffle) game = playMove(game, parseEngineMove(move))!;
    expect(duelResultOf(duel, game).kind).toBe("playing");
    for (const move of shuffle) game = playMove(game, parseEngineMove(move))!;
    expect(duelResultOf(duel, game)).toEqual({ kind: "survived" });
    const mated = playMove(createGame("4k3/8/8/8/8/8/3PPP2/q3K3 w - - 0 1"), parseEngineMove("e1d1"));
    expect(mated).toBeNull();
    expect(duelResultOf(duel, createGame("4k3/8/8/8/8/8/3PPP2/q3K3 w - - 0 1"))).toEqual({ kind: "mated" });
    expect(SURVIVE_MOVES).toBe(15);
  });
});

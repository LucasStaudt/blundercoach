import { describe, expect, it } from "vitest";
import { DUELS, DUEL_IDS } from "../chess/duel";
import { createGame } from "../chess/game";
import { mergeProgress } from "../progress/merge";
import { award, EMPTY_PROGRESS, parseProgress } from "../progress/progress";
import { DEFAULT_BOARD, equippedBoard } from "../skins/boards";
import { roadOpponent } from "./difficulty";
import { allWins, cleared, DIFFICULTIES, difficultyOf, EMPTY_ROAD, nextDuel, parseRoad, selectDifficulty, winDuel, winsAt } from "./road";

describe("Campanhas",()=>{
  it("mantém campanhas antigas no Médio e não mistura vitórias ao trocar",()=>{
    const old = parseRoad({won:["kid","bishop","simul"]});
    expect(difficultyOf(old)).toBe("medium");
    const easy = selectDifficulty(old,"easy",1);
    expect(nextDuel(easy)).toBe("kid");
    expect(nextDuel(selectDifficulty(winDuel(easy,"kid"),"medium",2))).toBe("master");
    expect(allWins(easy).size).toBe(3);
  });

  it("libera as três coroas de forma independente sem exigir a simultânea",()=>{
    let road=EMPTY_ROAD;
    for (const [i,mode] of DIFFICULTIES.entries()) {
      road=selectDifficulty(road,mode,10+i);
      for(const id of DUEL_IDS) {
        expect(cleared(road,mode)).toBe(false);
        road=winDuel(road,id);
      }
      expect(cleared(road,mode)).toBe(true);
    }
    const saved=parseRoad(JSON.parse(JSON.stringify(road)));
    for (const mode of DIFFICULTIES) expect(cleared(saved,mode)).toBe(true);
  });

  it("junta campanhas sem duplicar XP e mantém prêmios ao trocar",()=>{
    const a={...EMPTY_PROGRESS,road:DUEL_IDS.reduce(winDuel,selectDifficulty(EMPTY_ROAD,"easy",10))};
    const b={...EMPTY_PROGRESS,road:winDuel(selectDifficulty(EMPTY_ROAD,"hard",20),"kid")};
    const merged=mergeProgress(a,b);
    expect(difficultyOf(merged.road)).toBe("hard");
    expect(winsAt(merged.road,"hard")).toEqual(["kid"]);
    expect(cleared(merged.road,"easy")).toBe(true);
    expect(equippedBoard(merged.road,{id:"easy",effects:true,at:1}).id).toBe("easy");
    expect(equippedBoard(merged.road,{id:"hard",effects:true,at:1})).toEqual(DEFAULT_BOARD);
    expect(award(a,merged).points).toBe(a.points);
    expect(parseProgress(JSON.stringify(merged))).toEqual(merged);
  });

  it("muda o motor em todos os duelos e mantém as regras originais no Médio",()=>{
    for(const id of [...DUEL_IDS,"simul"] as const){
      const board=createGame(DUELS[id].start);
      expect(roadOpponent(id,"easy",0).opponent.grip).toBeLessThan(roadOpponent(id,"hard",0).opponent.grip);
      expect(roadOpponent(id,"medium",0).opponent).toEqual(DUELS[id].opponent);
      expect(roadOpponent(id,"hard",0).distraction(board)).toBe(roadOpponent(id,"hard",8).distraction(board));
      expect(roadOpponent(id,"easy",4).distraction(board)).toBeLessThan(1);
    }
  });
});

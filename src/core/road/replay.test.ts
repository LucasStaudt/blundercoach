import { expect, it } from "vitest";
import { DUEL_IDS } from "../chess/duel";
import { gameFrom } from "../chess/game";
import { EMPTY_NOTEBOOK, answerSlip, parseNotebook } from "../coach/notebook";
import { assignment, fileDuel } from "./training";
import { EMPTY_ROAD, cleared, mergeRoad, nextDuel, parseRoad, ratingOf, selectDifficulty, switchRun, winDuel } from "./road";
import { hasTravelPass } from "./tournament";

const complete = {...EMPTY_ROAD,won:[...DUEL_IDS]};
it("protects the original ending and separates replay victories even on sync",()=>{
  expect(switchRun(EMPTY_ROAD,5)).toEqual(EMPTY_ROAD);
  const fresh = switchRun(complete,10);
  expect(cleared(fresh,"medium")).toBe(true);
  expect(hasTravelPass(fresh)).toBe(false);
  expect(ratingOf(fresh)).toBe(400);
  const replay=winDuel(fresh,"kid");
  const original=switchRun(replay,20);
  expect(nextDuel(original)).toBeNull();
  for(const run of [mergeRoad(complete,replay),mergeRoad(replay,complete),switchRun(parseRoad(original),30),
    selectDifficulty(selectDifficulty(replay,"easy",25),"medium",26)]){
    expect(run.won).toEqual(["kid"]);
  }
  const again=switchRun({...replay,won:DUEL_IDS},40,true);
  expect(mergeRoad(replay,again).won).toEqual([]);
  expect(mergeRoad(replay,original).won).toEqual(DUEL_IDS);
});
it("turns a reviewed move into a single due practice position and schedules the next review",()=>{
  const game=gameFrom([{from:"f2",to:"f3"}])!;
  const positions=[{fen:"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",line:["e2e4"],score:30},
    {fen:game.fen,line:["e7e5"],score:-300}];
  const now=new Date(2026,10,1);
  const book=fileDuel(EMPTY_NOTEBOOK,game,"white",positions,now);
  const saved=parseNotebook(JSON.stringify(fileDuel(book,game,"white",positions,now)));
  expect(saved.slips).toHaveLength(1);
  expect(assignment(saved,now)?.slips[0].mistake.good).toEqual(["e2e4"]);
  expect(assignment(answerSlip(saved,saved.slips[0].id,true,now),now)).toBeNull();
  expect(fileDuel(EMPTY_NOTEBOOK,game,"black",positions,now).slips).toHaveLength(0);
});

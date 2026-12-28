import { expect, it } from "vitest";
import { createGame,playNotation } from "../chess/game";
import { nextMatchup,victorLevel,forecast } from "./matchup";
import { EMPTY_NOTEBOOK, type RivalResult } from "./notebook";
import { chapterInvite } from "./rival";
import { summaries,withRivals,mergeRivals,parseRivals } from "./rivalSync";
import { packTraining,unpackTraining } from "./training";

const matchup=nextMatchup(1474,[],"medium",1);
const result:RivalResult={at:123,chapter:1,focus:"fork",outcome:"win",matchup,memory:{id:"private",solved:true}};
const book={...EMPTY_NOTEBOOK,rivalry:[result]};

it("adapta a força sem atribuir vitórias fictícias aos bots",()=>{
  const next=nextMatchup(1474,[result],"medium",1);
  expect(next.victor).toBeGreaterThan(matchup.victor);
  expect(victorLevel(next.victor).sight.grip).toBeGreaterThan(victorLevel(matchup.victor).sight.grip);
  expect(nextMatchup(1474,[result],"easy",6).victor).toBeLessThanOrEqual(850);
  expect(nextMatchup(2020,[],"hard",6).victor).toBe(1900);
  expect(forecast(matchup.victor).find(r=>r.bot.id==="club")?.verdict).toBe("Favorite");
  expect(chapterInvite(1,book,"hard")).toBe(true);
  expect(chapterInvite(1,book,"medium")).toBe(false);
});

it("congela a força e os ratings da partida ao retomar",()=>{
  const saved=packTraining({level:victorLevel(matchup.victor),matchup,game:playNotation(createGame(),"d4")!,player:"white",focus:["fork"],stops:[],tests:[]});
  expect(unpackTraining(saved)?.matchup).toEqual(matchup);
  expect(unpackTraining(saved)?.level).toEqual(victorLevel(matchup.victor));
});

it("sincroniza resultados e medalhas sem posição, lances ou identificador local",()=>{
  const a=summaries(book);
  expect(JSON.stringify(a)).not.toContain("private");
  const b=parseRivals({rivalry:[{...result,fen:"private",matchup:{...matchup,line:"private"}}],badges:["fork","invalid"]});
  const merged=mergeRivals(a,b);
  expect(merged.rivalry).toHaveLength(1);
  expect(merged.rivalry[0].corrected).toBe(true);
  expect(merged.badges).toEqual(["fork"]);
  expect(JSON.stringify(merged)).not.toContain("private");
  expect(withRivals(EMPTY_NOTEBOOK,merged).rivalry[0].memory).toBeUndefined();
  expect(withRivals(book,merged).rivalry[0].memory).toEqual(result.memory);
});

import "./local-models.mjs";
import assert from "node:assert/strict";
import { Chess } from "chess.js";
const {FINALS}=await import("../src/core/road/titleMatches.ts");
const {gameFrom}=await import("../src/core/chess/game.ts");
const {duelOutcomeOf}=await import("../src/core/chess/duel.ts");
const {readDuel,saveDuel}=await import("../src/components/board/savedDuel.ts");
const {ratingOf,winDuel,EMPTY_ROAD}=await import("../src/core/road/road.ts");
const {titleAt}=await import("../src/core/road/titles.ts");
const data=new Map();
globalThis.localStorage={getItem:key=>data.get(key),setItem:(k,v)=>data.set(k,v)};
const examples={
  penny:"Kd6 Kd8 e6 Ke8 e7 Kf7 Kd7 Kf6 e8=Q",
  vance:"Kd5 Kf5 Rf1+ Kg4 Ke4 Kg3 Ke3 Kg2 Rf8 Kg3 Rg8+ Kh4 Kf4 Kh5 Kf5 Kh6 Kf6 Kh7 Rg2 Kh8 Kf7 Kh7 Rh2#",
  decimal:"b3 axb3 c3 bxc3 a3 c4 a2 c5 a1=Q",
  fortuna:"Qg8+ Rxg8 Nf7#",
};
for(const [id,test] of Object.entries(FINALS)){
  const board=new Chess(test.start);
  const moves=[];
  for(const san of examples[id].split(" ")){
    const {from,to,promotion}=board.move(san);
    moves.push({from,to,promotion});
    const game=gameFrom(moves,test.start);
    assert.ok(game);
    if(duelOutcomeOf(test,game)===null){
      saveDuel(id,{final:true,losses:1,game},"easy");
      const back=readDuel(id,"easy");
      assert.equal(back.final,true);
      assert.equal(back.game.fen,game.fen);
      assert.equal(readDuel(id,"medium").game,null);
    }
  }
  assert.equal(duelOutcomeOf(test,gameFrom(moves,test.start)),"win");
  assert.equal(titleAt(ratingOf(winDuel(EMPTY_ROAD,id))).letters,test.letters);
  console.log(test.letters,"passed");
}

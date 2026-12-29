import "./local-models.mjs";
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import ts from "typescript";
import assert from "node:assert/strict";
import { Chess } from "chess.js";
// The save store imports scene models with TS parameter properties, which
// Node's built-in type stripping cannot load.
registerHooks({
  load(url, context, next) {
    if (!url.endsWith(".ts")) return next(url, context);
    const source = ts.transpileModule(readFileSync(new URL(url),"utf8"), {
      compilerOptions: { target:ts.ScriptTarget.ES2022, module:ts.ModuleKind.ESNext },
    }).outputText;
    return { source, format:"module", shortCircuit:true };
  },
});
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

const {CUPS,trial,nextStage}=await import("../src/core/road/titleMatches.ts");
const lines={
  vance:["b4 g4 b3 g5 b2 g6 b1=Q","Ra6 Ke8 Rh7 Kf8 Ra8#"],
  decimal:["a6 gxf4+ Kxf4 Ke6 a7 Kd5 a8=Q","Qf2+ Kh3 Qg3#"],
  fortuna:["Rd1 Rxd1 Rxd1#","h4 Kf7 h5 Kg7 Kf5 Kh6 e5 Kxh5 e6 Kh6 e7 Kg7 e8=Q"],
};
assert.equal(nextStage("penny",0),3);
for(const id of Object.keys(CUPS)){
  let stage=nextStage(id,0);
  for(const line of lines[id]){
    const heat=trial(id,stage);
    const board=new Chess(heat.start);
    const moves=[];
    for(const san of line.split(" ")){
      const {from,to,promotion}=board.move(san);
      moves.push({from,to,promotion});
      const game=gameFrom(moves,heat.start);
      saveDuel(id,{stage,losses:1,game},"hard");
      const back=readDuel(id,"hard");
      assert.equal(back.stage,stage);
      assert.equal(back.game.fen,game.fen);
      assert.equal(readDuel(id,"medium").game,null);
    }
    assert.equal(duelOutcomeOf(heat,gameFrom(moves,heat.start)),"win");
    stage=nextStage(id,stage);
  }
  assert.equal(trial(id,stage),FINALS[id]);
  assert.equal(nextStage(id,stage),null);
  console.log(CUPS[id].name,"passed");
}

const {TOURNAMENTS}=await import("../src/core/road/tournament.ts");
const {rowsAfter,nameOf,countryOf}=await import("../src/components/town/standings.ts");
const hero={country:"BR",name:"Tester"};
for(const chapter of [3,4]){
  const event=TOURNAMENTS[chapter];
  for(let played=0;played<=3;played++){
    const rows=rowsAfter(event,played,{won:event.duels.slice(0,played)},hero);
    assert.equal(new Set(rows.map(row=>row.name)).size,8);
    for(const row of rows){
      assert.equal(row.name,nameOf(row.id,hero,event));
      if(!row.you && chapter===4) assert.equal(row.letters,"GM");
    }
    const firstSeed=rows.find(row=>row.id===event.entrants[0]);
    assert.equal(firstSeed.name,chapter===4?"Magnus Carlsen":"Luis Paulo Supi");
    assert.equal(firstSeed.rating,chapter===4?2804:2583);
    assert.equal(countryOf(firstSeed.id,hero,event),chapter===4?"NO":"BR");
    assert.equal(countryOf("you",hero,event),"BR");
  }
  console.log(event.title,"passed");
}

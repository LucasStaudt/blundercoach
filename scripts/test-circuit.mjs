// node --import ./scripts/local-models.mjs scripts/test-circuit.mjs
import assert from "node:assert/strict";
import { CHARACTERS } from "../src/core/road/looks.ts";
import { EMPTY_ROAD, changeItem, finishDuel, finishSide, goldOf, mergeRoad, nextDuel,
  parseRoad, ratingOf, registerSide, seasonOf, selectDifficulty } from "../src/core/road/road.ts";
import { field, items, shop, sides, table } from "../src/core/road/circuit.ts";
import { Chess } from "chess.js";
import { POSITIONS } from "../src/core/road/positions.ts";
let t=1;
const save = r=>parseRoad(JSON.parse(JSON.stringify(r)));
const hero={name:"Lucas",country:"BR",look:CHARACTERS[0].look};
let r=save({...EMPTY_ROAD,hero});
const win=(r)=>finishDuel(r,nextDuel(r),"win",t++);
assert.equal(registerSide(r,"masters",t++),r);
assert.equal(changeItem(r,"board",t++),r);
assert.equal(registerSide(r,"port",t++),r);
const moves=["e2e4","e7e5","g1f3"];
r=registerSide(r,"park",t++);
for(const result of ["win","win","win"]) {
  const a=seasonOf(r).active;
  r=save(finishSide(r,a,result,t++,moves));
  assert.equal(finishSide(r,a,result,t++),r);
}
assert.equal(goldOf(r),40);
assert.deepEqual(seasonOf(r).highlight.moves,moves);
r=save(changeItem(r,"hair",t++));
assert.equal(goldOf(r),10);
for(let i=0;i<2;i++) r=save(changeItem(r,"hair",t++));
assert.equal(goldOf(r),10);
assert.equal(seasonOf(r).equipped.includes("hair"),true);
assert.equal(goldOf(selectDifficulty(r,"hard",t++)),0);
assert.equal(ratingOf(r),400);
for(let i=0;i<6;i++) r=save(win(r));
assert.equal(goldOf(r),110);
assert.equal(seasonOf(r).week,3);
assert.equal(seasonOf(r).history[0].id,"speed");
const ranks=new Set();
for(const id of sides) {
  for(let n=0;n<27;n++){
    let side=registerSide(r,id,t++);
    const rating=ratingOf(side);
    for(let i=0;i<3;i++) {
      const entry=seasonOf(side).active;
      const result=["loss","draw","win"][Math.floor(n/3**i)%3];
      const updated=finishSide(side,entry,result,t++);
      side=mergeRoad(save(updated),side);
    }
    const s=seasonOf(side);
    assert.equal(s.active,undefined);
    assert.equal(s.week,4);
    assert.equal(ratingOf(side),rating);
    assert.equal(table(s.last,s.last.week).reduce((sum,row)=>sum+row.score,0),6);
    assert.equal(goldOf(side)-goldOf(r),s.history[0].prize);
    assert.notEqual(s.history[0].rival,id);
    ranks.add(s.history[0].rank);
  }
}
assert(ranks.has(1) && ranks.has(4));
r=registerSide(r,"port",t++);
const active=seasonOf(r).active;
const bots=field(active.id,active.week);
for(let i=0;i<6;i++)r=save(win(r));
assert.equal(goldOf(r),710);
assert.equal(seasonOf(r).history[0].id,"decimal");
assert.deepEqual(field(active.id,seasonOf(r).active.week),bots);
for(const item of items) {
  const before=goldOf(r);
  const owned=seasonOf(r).owned.includes(item);
  r=save(changeItem(r,item,t++));
  assert.equal(goldOf(r),before-(owned?0:shop[item].price));
}
for (const id of ["champion","presto","vance"]) assert.equal(new Chess(POSITIONS[id].fen).turn(),"w");
console.log("81 side tournament outcomes, replay, rival, shop, campaign and saves passed.");

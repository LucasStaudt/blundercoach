import { expect, it } from "vitest";
import { advance, invite } from "./live";
import { cityVisitors } from "./visitors";
import { masterSight, roadOpponent } from "./difficulty";

it("only the invited player accepts and each legal turn advances once",()=>{
  const room=invite("A","B",100);
  const accept={action:"accept" as const,id:room.id,revision:0};
  expect(advance(room,"A",accept,101)).toBeNull();
  expect(advance(room,"C",accept,101)).toBeNull();
  expect(advance(room,"B",accept,60100)).toBeNull();
  let game=advance(room,"B",accept,101)!;
  expect(advance(game,"A",{...accept,revision:1,action:"move",move:{from:"e2",to:"e6"}},102)).toBeNull();
  for(const [player,from,to] of [["A","f2","f3"],["B","e7","e5"],["A","g2","g4"],["B","d8","h4"]]){
    const move={action:"move" as const,id:game.id,revision:game.revision,move:{from,to}};
    expect(advance(game,player==="A"?"B":"A",move,110)).toBeNull();
    game=advance(game,player,move,111)!;
    expect(advance(game,player,move,112)).toBeNull();
  }
  expect(game.status).toBe("black");
  expect(advance(game,"B",{action:"resign",id:game.id,revision:game.revision},113)).toBeNull();
});

it("keeps NPCs separate and includes offline avatars without showing yourself",()=>{
  const member={nickname:"Guest",mine:false,online:false,outfit:"punk" as const,place:null,rating:1200,play:null,games:0};
  const guests=cityVisitors("BR",1,[member,{...member,mine:true,nickname:"Self"}],false);
  expect(guests.filter(p=>p.kind==="player").map(p=>p.nickname)).toEqual(["Guest"]);
  expect(cityVisitors("BR",1,[],false).every(p=>p.kind==="npc")).toBe(true);
});

it("reserves the deepest search for the optional Master",()=>{
  const final=roadOpponent("overlord","hard",0).opponent;
  expect(final.grip).toBeGreaterThan(roadOpponent("kid","hard",0).opponent.grip);
  expect(masterSight.reach.length).toBeGreaterThan(final.reach.length);
});

import { LEVELS } from "../engine/levels";
import { CHARACTERS, type Look } from "./looks";
import type { Cell } from "./map";
import { citySeed } from "./district";

export type Member = {
  nickname:string; outfit:Look["outfit"]; rating:number; place:number|null; mine:boolean; online:boolean; play:number|null; games:number;
};
export type Visitor = {
  nickname:string; outfit:Look["outfit"]; rating:number; cell:Cell;
} & ({kind:"player"; place:number|null} | {kind:"npc"; bot:string; line:string});

const travelers = [
  ["Mira Vale","I collect stamps from every club. The first was a pawn printed in potato ink."],
  ["Theo North","I take the long way to the station. There are three more chess tables that way."],
  ["Sol Vega","My sister taught me the fork at breakfast. I still check both sides of my toast."],
  ["Otto Bell","I used to fix clocks. Now I spend all my time trying to beat one."],
  ["Nina Reed","I keep a notebook of lost endings. The last page is still blank."],
  ["Ren Park","First rule of the market. Count the change before trading your queen."],
  ["Lina Cruz","See the lamp by the club? My dad played under it the night he won his first cup."],
  ["Basil Fox","I play a different opening in every city. Sometimes even on purpose."],
  ["Iris Lane","My lucky knight has a chipped ear. Still hears every plan."],
  ["Zeca Luz","I missed my train for a rematch. Best draw of my life."],
  ["Aya Stone","A passed pawn is a very small traveler with a very big dream."],
  ["Pip West","My coach said to develop my pieces. I named them all."],
] as const;

const corners:Cell[]=[[15,10],[11,7],[8,9],[16,12],[19,9],[29,11],[15,25],[34,24],[24,8],[12,22],[33,17],[22,25]];
export function cityVisitors(country:string,chapter:number,members:Member[],compact:boolean):Visitor[]{
  const offset=citySeed(country,"home")+chapter;
  const guests=members.filter(p=>!p.mine);
  const list:Visitor[]=[];
  for(const [i,cell] of corners.entries()){
    if(compact && i>=8) break;
    const j=i+offset;
    if(i%2===0 && i/2<guests.length){
      const guest=guests[(offset+i/2)%guests.length];
      list.push({kind:"player",nickname:guest.nickname,rating:guest.rating,outfit:guest.outfit,place:guest.place,cell});
    } else {
      const [nickname,line]=travelers[j%travelers.length];
      const bot=LEVELS[(j+chapter)%LEVELS.length];
      list.push({kind:"npc",nickname,line,bot:bot.id,rating:bot.rating,outfit:CHARACTERS[j%CHARACTERS.length].id,cell});
    }
  }
  return list;
}

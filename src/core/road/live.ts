import { createGame, outcomeOf, playMove, turnOf, type Color, type Game, type MoveInput } from "../chess/game";
import type { Member } from "./visitors";

export interface Match {
  id:string; white:string; black:string; game:Game; revision:number; expires:number;
  status:"invite"|"playing"|"white"|"black"|"draw"|"closed";
}
export type PublicMatch = Omit<Match,"white"|"black"> & {side:Color; opponent:string};
export type Lobby = {local:boolean; members:Member[]; match:PublicMatch|null};
export type Action = {action:"poll"|"leave"} | {action:"join";nickname:string;outfit:string} |
  {action:"invite";opponent:string} | {action:"accept"|"cancel"|"resign"|"move";id:string;revision:number;move?:MoveInput};

export function invite(white:string,black:string,now:number):Match {
  return {white,black,id:crypto.randomUUID(),status:"invite",revision:0,expires:now+60000,game:createGame()};
}
export function advance(m:Match,user:string,a:Action,now:number):Match|null {
  if(!("id" in a) || m.id!==a.id || m.revision!==a.revision || m.expires<=now) return null;
  const side = user===m.white?"white":user===m.black?"black":null;
  if(!side) return null;
  const next={...m,revision:m.revision+1,expires:now+120000};
  if(m.status==="invite"){
    if(a.action==="cancel") return {...next,status:"closed",expires:now};
    if(a.action==="accept" && side==="black") return {...next,status:"playing",expires:now+900000};
    return null;
  }
  if(m.status!=="playing") return null;
  if(a.action==="resign") return {...next,status:side==="white"?"black":"white"};
  if(a.action!=="move" || !a.move || turnOf(m.game)!==side) return null;
  const {from,to,promotion}=a.move;
  if(typeof from!=="string" || typeof to!=="string" || !/^[a-h][1-8]$/.test(from) || !/^[a-h][1-8]$/.test(to)) return null;
  const game=playMove(m.game,{from,to,...(promotion && {promotion})});
  if(!game) return null;
  const finish=outcomeOf(game,"white");
  if(finish) return {...next,game,status:finish==="draw"?"draw":finish==="win"?"white":"black"};
  return {...next,game,expires:now+900000};
}

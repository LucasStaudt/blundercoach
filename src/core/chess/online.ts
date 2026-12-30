import { advance, invite, type Match } from "../road/live";
import { createClock, outcomeOnTime, pressClock, timeLeft, type Clock } from "./clock";
import { turnOf, type Color, type MoveInput } from "./game";

export type Table = Match & {
  clock: Clock;
  offer?: Color;
  rematch?: Color;
  reason?: string;
};
export type View = Omit<Table, "white" | "black"> & {side:Color; connected:boolean; now:number};
export type Command = {
  action:"move"|"resign"|"draw"|"decline"|"rematch"|"abort";
  id:string; revision:number; move?:MoveInput;
};

export function startTable(white:string, black:string, now:number): Table {
  return {...invite(white,black,now), status:"playing", expires:now+45_000,
    clock:{...createClock({minutes:5,increment:0}), running:"white", since:now}};
}

export function viewOf(table:Table, side:Color, connected:boolean, now:number):View {
  const {id,game,revision,expires,status,clock,offer,rematch,reason} = table;
  return {id,game,revision,expires,status,clock,offer,rematch,reason,side,connected,now};
}

function finish(table:Table,status:Match["status"],reason:string,now:number):Table {
  return {...table, status, reason, revision:table.revision+1, expires:now+300_000,
    offer:undefined, clock:{...table.clock,running:null,left:{
      white:timeLeft(table.clock,"white",now),black:timeLeft(table.clock,"black",now)
    }}};
}

export function expireTable(table:Table, now:number) {
  if (table.status !== "playing" || table.expires > now) return table;
  if (table.game.moves.length < 2) return finish(table,"closed","Opening move timed out",now);
  const side = turnOf(table.game);
  return finish(table, outcomeOnTime(table.game,side)==="draw" ? "draw" : side==="white" ? "black":"white","Time expired",table.expires);
}

export function updateTable(table:Table, key:string, cmd:Command, now:number):Table {
  const side = table.white===key ? "white" : table.black===key ? "black" : null;
  if (!side || cmd.id!==table.id || cmd.revision!==table.revision) return table;
  if (table.status!=="playing") {
    if (cmd.action!=="rematch" || table.rematch===side || table.expires<=now) return table;
    return table.rematch ? startTable(table.black,table.white,now)
      : {...table,rematch:side,revision:table.revision+1};
  }
  if (table.expires<=now) return expireTable(table,now);
  if (cmd.action==="abort" && table.game.moves.length<2) return finish(table,"closed","Game cancelled",now);
  if (cmd.action==="draw" && table.offer!==side) {
    return table.offer ? finish(table,"draw","Draw by agreement",now)
      : {...table,offer:side,revision:table.revision+1};
  }
  if (cmd.action==="decline" && table.offer && table.offer!==side)
    return {...table,offer:undefined,revision:table.revision+1};
  if (cmd.action!=="resign" && cmd.action!=="move") return table;
  if (cmd.action==="move" && cmd.move?.promotion !== undefined &&
      !["q","r","b","n"].includes(cmd.move.promotion)) return table;
  const next = advance(table,key,{...cmd,action:cmd.action},now);
  if (!next) return table;
  const updated:Table = {...table,...next,offer:table.offer===side ? side : undefined};
  if (next.status!=="playing") return finish(updated,next.status,
    cmd.action==="resign" ? "Resignation" : next.status==="draw" ? "Draw" : "Checkmate",now);
  const clock = pressClock(table.clock,side,now);
  const left = clock.left[turnOf(next.game)];
  return {...updated,clock,expires:now+(next.game.moves.length<2 ? Math.min(45_000,left):left)};
}

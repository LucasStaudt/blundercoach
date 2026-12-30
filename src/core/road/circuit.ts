import type { Score } from "./tournament";
import type { Outcome } from "../chess/game";

export const events = {
  park: {title:"Riverside Open", rating:0, base:650, prize:40, rule:"Classical start · Three games"},
  port: {title:"Port Cup", rating:800, base:1050, prize:80, rule:"Three middlegames · White to move"},
  masters: {title:"Masters Invitational", rating:1200, base:1550, prize:140, rule:"Invitation only · Three games"},
};
export type Side = keyof typeof events;
export const sides = Object.keys(events) as Side[];
export const majors = {speed:"Regional tournament",presto:"National championship",decimal:"World championship"};
export const names = {...majors,park:events.park.title,port:events.port.title,masters:events.masters.title};
type EventId = keyof typeof names;

export const shop = {
  hair:{name:"Amethyst hair", price:30, note:"Violet curls for your town avatar"},
  coat:{name:"Royal saffron", price:65, note:"A gold-trimmed royal outfit in town"},
  board:{name:"Cedar & ivory", price:45, note:"Warm wood squares for campaign and circuit games"},
  pieces:{name:"Midnight ink", price:80, note:"Ink silhouettes for campaign and circuit games"},
  effect:{name:"Solar flare", price:55, note:"A sunburst on each move in both modes"},
};
export type Item = keyof typeof shop;
export const items = Object.keys(shop) as Item[];
export type Entry = {id:Side; week:number; seed:number; scores:Score[]};
type Result = {id:EventId; week:number; place:number; points:number; prize:number; rival:EventId; rank:number; form:number; upset:number};
export type Highlight = {id:Side; week:number; round:number; moves:string[]};
export type Season = {
  highlight?: Highlight;
  last?:Entry;
  week:number; earned:number; podiums:number; cups:number; victorCups:number; form:number;
  owned:Item[]; equipped:Item[]; history:Result[]; active?:Entry;
};
export const fresh:Season = {week:1,earned:0,podiums:0,cups:0,victorCups:0,form:0,owned:[],equipped:[],history:[]};
const count = (v:unknown,max=100000000) => typeof v==="number" && Number.isInteger(v) && v>=0 && v<=max;
export function parseSeason(raw?:Season):Season|undefined {
  if (!raw || !count(raw.week) || !raw.week) return;
  const owned=items.filter(i=>Array.isArray(raw.owned)&&raw.owned.includes(i));
  const equipped=owned.filter(i=>Array.isArray(raw.equipped)&&raw.equipped.includes(i));
  const history=Array.isArray(raw.history)?raw.history.slice(0,24).filter(r=>r &&
    typeof r.id==="string" && typeof r.rival==="string" && Object.hasOwn(names,r.id) && Object.hasOwn(names,r.rival) && count(r.week) &&
    count(r.place,8) && r.place>0 && count(r.rank,8) && r.rank>0 && typeof r.points==="number" && count(r.points*2,6) && count(r.prize,400) &&
    count(r.upset,4000) && count(r.form+120,240)):[];
  const h=raw.highlight;
  const highlight=h && sides.includes(h.id) && count(h.week) && h.week>0 && count(h.round,2) &&
    Array.isArray(h.moves) && h.moves.length>0 && h.moves.length<=500 &&
    h.moves.every(m=>typeof m==="string" && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m)) ?
    {id:h.id,week:h.week,round:h.round,moves:[...h.moves]} : undefined;
  function readEntry(a:Entry|undefined, complete:boolean) {
    return a && sides.includes(a.id) && count(a.week) && a.week>0 && count(a.seed,Number.MAX_SAFE_INTEGER) && Array.isArray(a.scores) &&
    (complete?a.scores.length===3:a.scores.length<3) && a.scores.every(x=>[0,.5,1].includes(x)) ? {id:a.id,week:a.week,seed:a.seed,scores:[...a.scores]} : undefined;
  }
  return {week:raw.week,owned,equipped,history,highlight,last:readEntry(raw.last,true),active:readEntry(raw.active,false),earned:count(raw.earned)?raw.earned:0,
    cups:count(raw.cups)?raw.cups:0,podiums:count(raw.podiums)?raw.podiums:0,
    victorCups:count(raw.victorCups)?raw.victorCups:0,form:count(raw.form+120,240)?raw.form:0};
}

export const cost = (s:Season)=>s.owned.reduce((sum,i)=>sum+shop[i].price,0);
const rosters = {
  park:["Lia Reed","Otto Park","Ada Birch","Sky Quinn","Noah Pike"],
  port:["Pia North","Ed Bell","Tess Wake","Ben Bay","Eli Marsh"],
  masters:["Anya Vale","Felix West","Cora Jin","Ari Khan","Jo Silva"],
};
export function field(id:Side,week:number) {
  return [-120,0,140].map((offset,i)=>({
    name:rosters[id][(week-1+i)%5],rating:events[id].base+offset+((week+i)%3)*20
  }));
}
export function invited(s:Season,rating:number) {
  return rating>=events.masters.rating && s.podiums>0;
}
export function eligible(id:Side,s:Season,rating:number) {
  return rating>=events[id].rating && (id!=="masters" || invited(s,rating));
}

// One simulated board per round. Keep the draw and its scores stable across reloads.
function simulate(seed:number,i:number,difference:number):Score {
  const roll = Math.abs(Math.sin(seed%1000000 + 31*i)*43758.5453)%1;
  const probability = 1/(1+10**(-difference/400));
  return roll<probability-.1 ? 1 : roll>probability+.1 ? 0 : .5;
}
export function table(a:Entry,week:number) {
  const bots=field(a.id,week);
  const points=[0,0,0,0];
  a.scores.forEach((score,i)=>{
    points[3]+=score;
    points[i]+=1-score;
    const j=(i+1)%3,k=(i+2)%3;
    const other=simulate(a.seed,i,bots[j].rating-bots[k].rating);
    points[j]+=other;
    points[k]+=1-other;
  });
  return points.map((score,index)=>({index,score})).sort((a,b)=>b.score-a.score || a.index-b.index);
}

export function closeWeek(s:Season,id:EventId,place:number,points:number,prize:number,seed:number,upset=0,actual?:number):Season {
  const parallel=sides.filter(cup=>cup!==id);
  const rival=actual?id:parallel[(s.week-1)%parallel.length];
  const rank=actual ?? 4-[0,1,2].reduce<number>((sum,i)=>sum+Number(simulate(seed,10+i,s.form+165-i*100)===1),0);
  const form=Math.min(120,Math.max(-120,s.form+[0,35,10,-15,-40][Math.min(4,rank)]));
  const result={week:s.week,id,place,points,prize,rival,rank,form,upset};
  return {...s,week:s.week+1,form,cups:s.cups+Number(place===1),podiums:s.podiums+Number(place<=3),
    victorCups:s.victorCups+Number(rank===1),history:[result,...s.history].slice(0,24)};
}
export function scoreSide(s:Season,a:Entry,outcome:Outcome,rating:number,moves?:string[]):Season {
  const best=s.highlight;
  const round=a.scores.length;
  if(outcome==="win" && moves?.length && moves.length<=500 &&
    (!best || field(best.id,best.week)[best.round].rating<field(a.id,a.week)[round].rating)) {
    s={...s,highlight:{id:a.id,week:a.week,round,moves}};
  }
  const score:Score=outcome==="win"?1:outcome==="draw" ? .5 : 0;
  const active={...a,scores:[...a.scores,score]};
  if(active.scores.length<3) return {...s,active};
  const rows=table(active,a.week);
  const place=rows.findIndex(row=>row.index===3)+1;
  const prize=Math.floor(events[a.id].prize*[1,.5,.25,0][place-1]);
  const upset=Math.max(0,...field(a.id,a.week).map((bot,i)=>active.scores[i]===1 && bot.rating>rating ? bot.rating:0));
  return closeWeek({...s,last:active,active:undefined,earned:s.earned+prize},a.id,place,rows[place-1].score,prize,a.seed,upset);
}

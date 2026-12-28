import { engineMoveOf, type Game, type Color } from "../chess/game";
import { findSlips, type Mistake } from "../coach/analysis";
import { describeMistake, type FactKind } from "../coach/facts";
import { gameId } from "../coach/habits";
import { dayOf, keepSlips, type Notebook } from "../coach/notebook";
import type { ScoredPosition } from "../engine/scoring";

export const tasks: Record<FactKind,string> = {
  "missed-mate":"Find the finish", "allowed-mate":"Keep your king safe",
  "loose-piece":"Rescue a loose piece", "bad-trade":"Count the exchange",
  fork:"Stop the fork", "lost-material":"Save material",
  "missed-material":"Find the loose target", "worse-position":"Improve your position",
};

// Reuse the completed review. These single-line exercises are practice only, never rated.
export function fileDuel(book:Notebook,game:Game,side:Color,positions:ScoredPosition[],now:Date) {
  if(!game.moves.length || positions.length!==game.moves.length+1) return book;
  const misses = findSlips(positions.map(p=>p.score),positions[0].fen.split(" ")[1]===side[0]);
  const mistakes:Mistake[]=[];
  for(const {ply} of misses){
    const {fen,line,score}=positions[ply], after=positions[ply+1];
    const move=game.moves[ply], played=engineMoveOf(move);
    if(!line[0] || line[0]===played) continue;
    mistakes.push({ply,fen,played:{from:move.from,to:move.to,notation:move.notation},good:[line[0]],difficulty:1200,
      fact:describeMistake({fen,played,before:score,after:after.score,bestLine:line,replyLine:after.line})});
    if(mistakes.length===3) break;
  }
  const start=Array.from(positions[0].fen).reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0)|0,0);
  return keepSlips(book,"road-"+start.toString(36)+"-"+gameId(game,side),mistakes,now,false);
}

export function assignment(book:Notebook,now:Date) {
  const day=dayOf(now);
  const recent=[...book.slips].sort((a,b)=>b.at-a.at).slice(0,60);
  const frequency = (kind:FactKind)=>new Set(recent.filter(s=>s.mistake.fact.kind===kind).map(s=>s.game)).size;
  const due=recent.filter(s=>s.due<=day);
  due.sort((a,b)=>frequency(b.mistake.fact.kind)-frequency(a.mistake.fact.kind) || a.streak-b.streak);
  if(!due.length) return null;
  const kind=due[0].mistake.fact.kind;
  return {title:tasks[kind],games:frequency(kind),slips:due.filter(s=>s.mistake.fact.kind===kind).slice(0,3)};
}

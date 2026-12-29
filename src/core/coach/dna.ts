import type { OwnGame } from "./notebook";
import type { FormGame } from "../progress/form";

export const traits = [
  ["Aggression", "At least two moves that capture or give check."],
  ["Development", "At least three bishop or knight moves."],
  ["Castling", "Castled on either side."],
  ["Center", "Moved a pawn to d4, e4, d5 or e5."],
  ["Queen play", "Brought the queen into play."],
  ["Flank play", "Advanced an a, b, g or h pawn."],
] as const;

function signals(game: OwnGame) {
  const moves = game.line.slice(0,16).filter((_,i)=>i%2 === (game.player==="white"?0:1));
  return [
    moves.filter(m=>/[x+#]/.test(m)).length>=2,
    moves.filter(m=>/^[BN]/.test(m)).length>=3,
    moves.some(m=>/^O-O/.test(m)),
    moves.some(m=>/^(?:[a-h]x)?[de][45]/.test(m)),
    moves.some(m=>m.startsWith("Q")),
    moves.some(m=>/^[abgh][2-7]/.test(m)),
  ];
}

function summarize(games: OwnGame[], form: readonly FormGame[]) {
  const rows = games.map(signals);
  const reviewed = form.filter(f=>games.some(g=>g.id===f.id));
  const moves = reviewed.reduce((n,g)=>n+g.moves,0);
  const loss = moves ? reviewed.reduce((n,g)=>n+g.loss*g.moves,0)*100/moves : null;
  const values = traits.map((_,i)=>Math.round(100*rows.filter(row=>row[i]).length/games.length));
  const [attack,development,castle,center,queen,flank] = values;
  const style = attack>=60 ? "Early attacker" : flank>=70 && center<70 ? "Flank specialist"
    : castle>=60 && development>=60 ? "Steady builder" : queen>=60 ? "Queen explorer"
    : center>=75 ? "Center player" : "Flexible opener";
  return { values, style, loss, reviewed:reviewed.length, count:games.length,
    wins:games.filter(g=>g.outcome==="win").length, draws:games.filter(g=>g.outcome==="draw").length };
}

export function chessDNA(games:readonly OwnGame[],form:readonly FormGame[],side:"all"|"white"|"black") {
  const eligible=games.filter(g=>(side==="all"||g.player===side) && g.line.length >= (g.player==="white"?15:16))
    .sort((a,b)=>a.at-b.at);
  const total=eligible.length;
  const size=total<6 ? total : Math.min(10,Math.floor(total/2));
  return {total,latest:size ? summarize(eligible.slice(-size),form) : null,
    earlier:total>=6 ? summarize(eligible.slice(-size*2,-size),form) : null};
}

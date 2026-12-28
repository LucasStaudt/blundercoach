// Alternate last moves in public/tactics.json (Lichess CC0). No player attribution.
import { readFileSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { Chess } from "chess.js";

const data = JSON.parse(readFileSync("public/tactics.json", "utf8"));
const engine = spawn(process.execPath, ["public/engine/stockfish-19-lite-single.js"]);
const lines = createInterface({ input: engine.stdout })[Symbol.asyncIterator]();
function send(command) { engine.stdin.write(command + "\n"); }
send("uci");
send("setoption name MultiPV value 50");
async function scores(fen, depth) {
  send("position fen " + fen);
  send("go depth " + depth);
  const moves = [];
  for (;;) {
    const {value, done} = await lines.next();
    if (done) throw Error("Stockfish stopped");
    if (value.startsWith("bestmove")) return moves;
    const match = value.match(/^info depth (\d+) .* score cp (-?\d+) .* pv (.+)$/);
    if (match && +match[1] === depth) moves.push({ cp: +match[2], line: match[3].split(" ") });
  }
}

const fresh = [];
const seen = new Set();
for (const [, , before, line] of [...data.real, ...data.ghost]) {
  const game = new Chess(before);
  game.move(line.split(" ")[0]);
  seen.add(game.fen().split(" ").slice(0,4).join(" "));
}
for (const [id,,before,last] of [...data.real, ...data.ghost]) {
  if (fresh.length >= 64) break;
  const game = new Chess(before);
  const options = game.moves({verbose:true}).filter(m=>m.lan!==last.split(" ")[0] && !/[+#]/.test(m.san));
  const choices = options.sort((a,b)=>Number(!!b.captured)-Number(!!a.captured));
  for (const m of choices.slice(0,5)) {
    const b = new Chess(m.after);
    const key = b.fen().split(" ").slice(0,4).join(" ");
    if (seen.has(key) || b.isGameOver()) continue;
    const legal = b.moves({verbose:true});
    const traps = legal.filter(x=>x.captured && x.piece!=="p" && b.isAttacked(x.to,m.color));
    if (!traps.length) continue;
    const plausible = (moves) => moves.length>=4 && Math.abs(moves[0].cp)<95 && moves[0].cp-moves[3].cp<=55;
    if (!plausible(await scores(b.fen(),5))) continue;
    const ranked = await scores(b.fen(),10);
    if (!plausible(ranked)) continue;
    const bait = ranked.find(({cp,line}) => cp < -240 && line[1] && traps.some(x=>x.lan===line[0] && x.to===line[1].slice(2,4)));
    if (!bait) continue;
    const safe = ranked.filter(x=>ranked[0].cp-x.cp<=65).map(x=>x.line[0]);
    const rating = 400 + 10 * Math.min(39,Math.max(0,Math.round((600+bait.cp)/12)+Math.floor(legal.length/6)));
    fresh.push(["b"+id,rating,before,m.lan,safe.join(" "),bait.line.slice(0,2).join(" "),0]);
    seen.add(key);
    console.log(fresh.length, id, rating);
    break;
  }
}
send("quit");
if (fresh.length !== 64) throw Error("Incomplete practice set");
writeFileSync("public/beginner-ghosts.json", JSON.stringify(fresh));

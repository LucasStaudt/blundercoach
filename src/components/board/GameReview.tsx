"use client";

import { useEffect, useMemo, useState } from "react";
import { Chess, DEFAULT_POSITION } from "chess.js";
import { parseEngineMove, type Color, type Game } from "@/core/chess/game";
import { SCAN_DEPTH } from "@/core/coach/analysis";
import { grades, performance } from "@/core/coach/performance";
import { scorePositions, type ScoredPosition } from "@/core/engine/scoring";
import { Stockfish } from "@/core/engine/stockfish";
import { MIN_MOVES, SINGLE_GAME_SPREAD } from "@/core/progress/form";
import { winChance } from "@/core/progress/marks";
import { fileDuel } from "@/core/road/training";
import { updateNotebook } from "@/components/coach/notebookStore";
import { BoardPreview } from "./BoardPreview";

export type Scan = ScoredPosition[] | "pending";
type Props = { training?:boolean; game: Game; player: Color; scan?: Scan };

export function GameReview(props: Props) {
  if (!props.game.moves.length) return null;
  return <Review key={props.game.fen + props.game.moves.length} {...props} />;
}

function Review({game, player, scan, training}: Props) {
  const [attempt, retry] = useState(0);
  const [result, setResult] = useState<ScoredPosition[] | number | "failed">(0);
  useEffect(() => {
    if (scan) return;
    let active = true;
    let engine: Stockfish | undefined;
    async function run() {
      try {
        engine = Stockfish.start();
        const positions = await scorePositions(engine, game, player, SCAN_DEPTH, (done, total) => {
          if (active) setResult(Math.round(100 * done / total));
        });
        if (active) setResult(positions);
      } catch {
        if (active) setResult("failed");
      } finally {
        if (active) engine?.dispose();
      }
    }
    void run();
    return () => { active = false; engine?.dispose(); };
  }, [game, player, attempt, scan]);
  const data = scan ?? result;
  useEffect(()=>{
    if(training && Array.isArray(data)) updateNotebook(book=>fileDuel(book,game,player,data,new Date()));
  },[training,data,game,player]);
  return <section className="mt-4 overflow-hidden rounded-lg border border-ink/15 bg-paper text-base" aria-label="Game review">
    <h2 className="bg-harbor px-3 py-2 font-display text-lg text-paper">Game review</h2>
    {Array.isArray(data) ? <Summary game={game} player={player} positions={data}/> :
      data === "failed" ? <button className="w-full p-3 font-bold underline" onClick={() => {setResult(0); retry(attempt + 1);}}>Analysis unavailable. Try again</button> :
      <p role="status" className="p-3">Stockfish is reviewing your moves… {typeof data === "number" && data + "%"}</p>}
  </section>;
}

const badges = ["bg-teal-700 text-white", "bg-green-800 text-white", "bg-green-200", "bg-lime-100", "bg-yellow-200", "bg-orange-300", "bg-red-800 text-white"];
const symbols = ["!!", "★", "!", "✓", "?!", "?", "??"];

function evaluation(cp: number) {
  const sign = cp > 0 ? "+" : cp < 0 ? "−" : "";
  const n = Math.abs(cp);
  if (n === 100000) return sign + "Mate";
  return sign + (n > 99000 ? "M" + (100000 - n) : (n / 100).toFixed(2));
}

function Summary({game, player, positions}: Props & {positions: ScoredPosition[]}) {
  const {rows, sides} = useMemo(() => performance(game, player, positions), [game, player, positions]);
  const [index, select] = useState(() => rows.reduce((best, row, i) =>
    row.mine && (!rows[best].mine || row.loss > rows[best].loss) ? i : best, 0));
  const row = rows[index];
  const best = row.best && new Chess(row.fen).move(parseEngineMove(row.best)).san;
  const points = positions.map((p,i) => (100*i/rows.length) + "," + (40 - 40*winChance(p.score))).join(" ");
  const grid = "grid grid-cols-[1fr_22%_25%] items-center px-2 py-1 text-center tabular-nums";
  return <>
    <div className={grid + " bg-board-light text-sm font-bold"}><span/><span>You</span><span>Rival</span></div>
    <div className={grid}><span className="text-left">Accuracy</span>{sides.map((s,i) =>
      <strong key={i}>{s.accuracy == null ? "—" : s.accuracy + "%"}</strong>)}</div>
    <div className={grid + " bg-mist"}><span className="text-left">Performance</span>{sides.map((s,i) =>
      <strong key={i}>{s.rating === null ? "—" : "≈" + s.rating}</strong>)}</div>
    <div className={grid + " text-sm"}><span className="text-left">Decisions rated</span>{sides.map((s,i) =>
      <span key={i}>{s.decisions}</span>)}</div>
    <div className="px-2 py-2 text-sm leading-tight">
      <p>One game only. {sides.some(s => s.rating === null) && <>Needs {MIN_MOVES} rated decisions per side. </>}
        {game.start !== DEFAULT_POSITION && "Special objectives can skew these scores."}</p>
      <details className="mt-1">
        <summary className="cursor-pointer font-semibold underline">How is this estimated?</summary>
        <p className="mt-1">Accuracy covers every move. Performance skips forced replies and routine moves in decided positions. Larger drops in winning chances weigh more. A single game can be off by {SINGLE_GAME_SPREAD} points or more. Check your profile for a longer-term estimate.</p>
      </details>
    </div>
    {grades.map((grade,i) => <div className={grid + " even:bg-board-light"} key={grade}>
      <span className="text-left"><b className={"mr-1 inline-block w-6 text-center " + badges[i]}>{symbols[i]}</b>{grade}</span>
      {sides.map((s,j) => <span key={j}>{s.counts[i]}</span>)}
    </div>)}
    <div className="border-t border-ink/10 p-2">
      <div className="flex justify-between font-bold"><span>Your evaluation</span><span>{evaluation(row.before)} → {evaluation(row.after)}</span></div>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="my-2 h-16 w-full rounded-lg bg-board-light" role="img" aria-label="Win chances from your perspective, higher is better">
        <path d="M0 20H100" stroke="currentColor" strokeDasharray="2 2" strokeWidth=".4"/>
        <polyline points={points} stroke="#086247" strokeWidth="1.6" fill="none"/>
        <path d={`M${100*(index+1)/rows.length} 0v40`} stroke="#ba4321" strokeWidth="1"/>
      </svg>
      <div className="flex flex-wrap items-center justify-between gap-1 font-bold">
        <span>{row.mine ? "You" : "Rival"} · {row.label}</span>
        <span className={"px-1 " + badges[grades.indexOf(row.grade)]}>{row.grade}</span>
      </div>
      <p className="my-1 text-sm">Best move <strong>{best}</strong> · {Math.round(row.loss*100)} pp lost</p>
      <details>
        <summary className="cursor-pointer py-2 font-bold underline">See position before move</summary>
        <BoardPreview position={row.fen.split(" ")[0]} label={"Before " + row.label}
          arrows={[...(row.played !== row.best ? [{...parseEngineMove(row.played), color:"#ee784e"}] : []),
            {...parseEngineMove(row.best), color:"#18b997"}]}/>
        <p className="text-sm">Green shows the engine choice. {row.played !== row.best && "Orange shows the move played."}</p>
      </details>
      <div className="grid grid-cols-2 gap-2">
        <button className="action-quiet px-2 disabled:opacity-40" disabled={!index} onClick={() => select(index-1)}>← Previous</button>
        <button className="action-quiet px-2 disabled:opacity-40" disabled={index===rows.length-1} onClick={() => select(index+1)}>Next →</button>
      </div>
      <div className="mt-2 grid max-h-44 grid-cols-2 overflow-auto">
        {rows.map((r,i) => <button key={i} aria-pressed={i===index} onClick={() => select(i)}
          className="flex min-h-11 items-center justify-between px-1 aria-pressed:bg-mist">
          {r.label}<span aria-label={r.grade} className={"w-6 font-bold " + badges[grades.indexOf(r.grade)]}>{symbols[grades.indexOf(r.grade)]}</span>
        </button>)}
      </div>
      <details className="mt-2 text-sm"><summary className="cursor-pointer font-bold">How we score</summary>
        Stockfish evaluates each position at depth {SCAN_DEPTH}. Losing 4, 10 or 15 percentage points of winning chances counts as an inaccuracy, mistake or blunder. Accuracy averages a score that drops faster for bigger losses. Brilliant flags a top move with a sound material sacrifice. Estimates can vary widely in a single game.
      </details>
    </div>
  </>;
}

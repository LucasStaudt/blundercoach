import { forecast, type Matchup } from "@/core/coach/matchup";
import { LABEL } from "@/core/road/road";

export function VersusVictor({matchup, name, previous}: {matchup:Matchup; name?:string; previous?:Matchup}) {
  const {player,victor,mode} = matchup;
  const delta = previous && previous.mode === mode ? victor - previous.victor : 0;
  const forecasts = forecast(victor);
  const best = forecasts.filter(f=>f.verdict === "Favorite").at(-1);
  return <div className="mt-3">
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-2 border-ink bg-board-light px-2 py-2 text-center">
      <div className="min-w-0"><p className="truncate text-base font-bold">{name || "You"}</p>
        <strong className="font-display text-2xl tabular-nums">{player}</strong></div>
      <span className="text-base font-bold">vs</span>
      <div><p className="text-base font-bold">Victor</p><strong className="font-display text-2xl tabular-nums">{victor}</strong></div>
    </div>
    <p className="mt-1 text-base leading-tight">{LABEL[mode]} · Your Play rating vs estimated strength{delta !== 0 && " ("+(delta>0?"+":"")+delta+" since last duel)"}</p>
    <details className="mt-2 text-base">
      <summary className="min-h-9 cursor-pointer font-bold underline">{best ? "Victor is favored against " + best.bot.name : "Victor vs the Play bots"}</summary>
      <p className="mb-2">Forecast only. A 75-point lead makes a favorite. Victor adapts to your Play rating, chapter and last six duels on this difficulty.</p>
      <ul className="divide-y divide-ink/20">{forecasts.map(({bot,verdict})=>
        <li key={bot.id} className="flex justify-between gap-2 py-1"><span>{bot.name} · {bot.rating}</span><strong>{verdict}</strong></li>)}</ul>
    </details>
  </div>;
}

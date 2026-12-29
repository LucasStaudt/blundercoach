import { useState } from "react";
import { PLAZA_TABLES } from "@/core/road/map";
import { personIn } from "@/core/road/people";
import { standingOf } from "@/core/road/rankings";
import { canPlay, winsIn, type Road } from "@/core/road/road";
import { useModal } from "@/components/ui/useModal";

export function PlazaTables({ road, close, choose }: {
  road: Road;
  close: () => void;
  choose: (table: typeof PLAZA_TABLES[number]) => boolean;
}) {
  const [blocked, setBlocked] = useState(false);
  const modal = useModal(undefined, close);
  const wins = winsIn(1, road);
  return (
    <section {...modal} aria-label="Chess square" className="absolute inset-0 z-20 grid place-items-center bg-black/50 p-3">
      <div className="max-h-full w-full max-w-lg overflow-y-auto rounded-lg border-2 border-[#cba568] bg-[#fff6df] text-[#302116] shadow-xl">
        <header className="sticky top-0 flex items-center justify-between bg-[#302116] px-4 py-2 text-[#ffe2a3]">
          <h2 className="font-display text-xl">Choose a table</h2>
          <button type="button" onClick={close} className="min-h-11 px-2 font-bold underline">Close</button>
        </header>
        <div className="px-4 pt-3 text-sm">
          <strong>Regional qualification · {wins}/3 wins</strong>
          <p>{wins === 0 ? "Pick either of the first two tables. The pawn race is a good place to start."
            : wins === 1 ? "Win at the other opening table to unlock the Park Master."
            : "The Park Master is ready. Win this game to enter the regional tournament."}</p>
        </div>
        <ol className="space-y-2 p-3">
          {PLAZA_TABLES.map((table, index) => {
            const { host, duel, game } = table;
            const locked = duel && !canPlay(road, duel);
            const won = duel && road.won.includes(duel);
            const content = <>
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#493324] font-bold text-[#ffe2a3]">{index + 1}</span>
              <span className="grow">
                <strong>{personIn(host, 1).name} · {standingOf(host, 1)?.rating}</strong>
                <span className="block text-sm">{game}</span>
              </span>
              <strong className="text-right text-sm">{locked ? duel === "master" ? "Win 1 & 2" : "Win once" : won ? "✓ Rematch" : "Play →"}</strong>
            </>;
            const style = "flex min-h-16 items-center gap-3 rounded-md border px-3 py-2";
            return <li key={host}>
              {index === 3 && <h3 className="pb-2 pt-3 text-sm font-bold">Optional games · No qualification points</h3>}
              {locked ? <div className={style + " border-[#c7b99e] bg-[#ede4d2] text-[#695b48]"}>{content}</div> :
                <button type="button" className={style + " w-full text-left border-[#7d946d] bg-[#e4efdc] hover:bg-[#fae093] focus-visible:bg-[#fae093]"}
                  onClick={() => {
                    if (choose(table)) close();
                    else setBlocked(true);
                  }}>{content}</button>}
            </li>;
          })}
        </ol>
        {blocked && <p role="alert" className="px-4 pb-2 text-sm">The path is blocked. Try again in a moment.</p>}
        <p className="px-4 pb-3 text-xs">Opponent ratings are fictional.</p>
      </div>
    </section>
  );
}

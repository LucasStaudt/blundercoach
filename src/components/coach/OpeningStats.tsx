import type { Color } from "@/core/chess/game";
import type { Popularity } from "@/core/openings/book";

const SHOWN = 4;

interface OpeningStatsProps {
  moves: readonly Popularity[];
  side: Color;
  /** O lance que acabou de ser respondido, que aparece mesmo quando é raro. */
  answer: string;
}

/** O que outras pessoas jogam nesta posição e quanto vencem com cada lance. */
export function OpeningStats({ moves, side, answer }: OpeningStatsProps) {
  if (moves.length === 0) return null;
  const top = moves.slice(0, SHOWN);
  const mine = moves.find(({ move }) => move === answer);
  const rows = mine && !top.includes(mine) ? [...top, mine] : top;
  return (
    <>
      <table className="mt-3 w-full border-2 border-ink text-left">
        <caption className="pb-1 text-left font-bold">What people play here</caption>
        <thead className="bg-board-light text-base">
          <tr>
            <th scope="col" className="px-3 py-1">Move</th>
            <th scope="col" className="px-3 py-1 text-right">Played</th>
            <th scope="col" className="px-3 py-1 text-right">{side === "white" ? "White wins" : "Black wins"}</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map(({ move, share, wins }) => (
            <tr
              key={move}
              aria-current={move === answer || undefined}
              className={`border-t border-ink ${move === answer ? "bg-gold" : ""}`}
            >
              <th scope="row" className="px-3 py-1">{move}</th>
              <td className="px-3 py-1 text-right">{percent(share)}</td>
              <td className="px-3 py-1 text-right">{wins === null ? "–" : percent(wins)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.some(({ wins }) => wins === null) && (
        <p className="mt-1 text-base text-ink-soft">A dash means too few games to tell.</p>
      )}
    </>
  );
}

export function percent(part: number) {
  return part < 0.01 ? "under 1%" : `${Math.round(part * 100)}%`;
}

import type { Color } from "@/core/chess/game";
import type { Popularity } from "@/core/openings/book";
import { usualMove, type Tally } from "@/core/openings/own";

const SHOWN = 4;

interface OpeningStatsProps {
  moves: readonly Popularity[];
  side: Color;
  /** O lance que acabou de ser respondido, que aparece mesmo quando é raro. */
  answer: string;
  /** O que a própria pessoa jogou aqui, nas partidas dela. */
  own: ReadonlyMap<string, Tally>;
}

/** O que outras pessoas jogam nesta posição e quanto vencem com cada lance. */
export function OpeningStats({ moves, side, answer, own }: OpeningStatsProps) {
  if (moves.length === 0) return null;
  const usual = usualMove(own);
  const top = moves.slice(0, SHOWN);
  const mine = moves.find(({ move }) => move === answer);
  const habit = moves.find(({ move }) => move === usual?.move);
  const rows = [...new Set([...top, habit, mine])].filter((row) => row !== undefined);
  return (
    <>
      <table className="mt-3 w-full border-2 border-ink text-left">
        <caption className="pb-1 text-left font-bold">What people play here</caption>
        <thead className="bg-board-light text-base">
          <tr>
            <th scope="col" className="px-2 py-1">Move</th>
            <th scope="col" className="px-2 py-1 text-right">Played</th>
            <th scope="col" className="px-2 py-1 text-right">{side === "white" ? "White wins" : "Black wins"}</th>
            {usual && <th scope="col" className="px-2 py-1 text-right">You won</th>}
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map(({ move, share, wins }) => (
            <tr
              key={move}
              aria-current={move === answer || undefined}
              className={`border-t border-ink ${move === answer ? "bg-gold" : ""}`}
            >
              <th scope="row" className="px-2 py-1">{move}</th>
              <td className="px-2 py-1 text-right">{percent(share)}</td>
              <td className="px-2 py-1 text-right">{wins === null ? "–" : percent(wins)}</td>
              {usual && <td className="px-2 py-1 text-right">{own.has(move) ? tallyText(own.get(move)!) : ""}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.some(({ wins }) => wins === null) && (
        <p className="mt-1 text-base text-ink-soft">A dash means too few games to tell.</p>
      )}
      {usual && usual.move !== answer && usual.times > 1 && (
        <p className="mt-2">
          In your games you usually play {usual.move} here ({usual.times} of {usual.of} times).
        </p>
      )}
    </>
  );
}

/** "3 of 5": o número pequeno diz sozinho o quanto confiar nele. */
const tallyText = ({ wins, games }: Tally) => `${wins} of ${games}`;

export function percent(part: number) {
  return part < 0.01 ? "under 1%" : `${Math.round(part * 100)}%`;
}

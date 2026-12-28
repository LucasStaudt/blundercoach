"use client";

import Link from "next/link";
import type { Color } from "@/core/chess/game";
import type { OwnGame } from "@/core/coach/notebook";
import type { Book } from "@/core/openings/book";
import { GAMES_TO_TELL, ownMoves, usualMove, weakLines, type WeakLine } from "@/core/openings/own";
import type { Course } from "@/core/openings/training";
import { useBook } from "./openingBook";
import { percent } from "./OpeningStats";

const SHOWN = 3;

interface YourOpeningsProps {
  games: readonly OwnGame[];
  busy: boolean;
  onPractice: (course: Course) => void;
}

/** O que a pessoa joga na abertura e as linhas em que ela vence menos do que os outros. */
export function YourOpenings({ games, busy, onPractice }: YourOpeningsProps) {
  const book = useBook(games.length > 0);
  return (
    <section className="mt-5">
      <h2 className="font-display text-xl">Your openings</h2>
      {games.length === 0 ? (
        <p className="mt-1">
          Nothing here yet. Play without help, or{" "}
          <Link href="/coach#review" className="font-bold underline">
            paste a finished game in PGN
          </Link>
          , and you&apos;ll see how each opening goes for you.
        </p>
      ) : book ? (
        <Known book={book} games={games} busy={busy} onPractice={onPractice} />
      ) : (
        <p className="mt-1">Looking at your games…</p>
      )}
    </section>
  );
}

function Known({ book, games, busy, onPractice }: YourOpeningsProps & { book: Book }) {
  const habits = [
    { label: "As White", side: "white", path: [] },
    { label: "Facing e4", side: "black", path: ["e4"] },
    { label: "Facing d4", side: "black", path: ["d4"] },
  ].flatMap(({ label, side, path }) => {
    const usual = usualMove(ownMoves(book, games, path, side as Color));
    return usual ? [{ label, ...usual }] : [];
  });
  const weak = weakLines(book, games).slice(0, SHOWN);
  return (
    <>
      <dl className="mt-1 flex flex-wrap gap-x-6 gap-y-1">
        {habits.map(({ label, move, times, of }) => (
          <div key={label} className="flex gap-1.5">
            <dt>{label}:</dt>
            <dd>
              <strong>{move}</strong> in {times} of {of} {of === 1 ? "game" : "games"}
            </dd>
          </div>
        ))}
      </dl>
      {weak.length > 0 ? (
        <>
          <h3 className="mt-3 font-bold">Where you win less than others do</h3>
          <ul className="mt-1 grid gap-2">
            {weak.map((line) => (
              <li
                key={`${line.side} ${line.path.join(" ")}`}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-2 border-ink px-3 py-2 leading-tight"
              >
                <div>
                  <strong className="block">{line.name ?? "Uncommon line"}</strong>
                  <span className="text-base">
                    {lineText(line.path)}, as {line.side === "white" ? "White" : "Black"}. You won {line.tally.wins}
                    {line.tally.draws > 0 && ` and drew ${line.tally.draws}`} of {line.tally.games}, others win {percent(line.usual)}.
                  </span>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onPractice(courseOf(line))}
                  className="min-h-11 border-2 border-ink bg-sun px-4 font-bold hover:bg-gold max-sm:w-full"
                >
                  Practice
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-2 text-base">
          No weak opening stands out yet. It takes at least {GAMES_TO_TELL} games in the same one to tell.
        </p>
      )}
    </>
  );
}

function courseOf({ side, path, name }: WeakLine): Course {
  return { id: `${side} ${path.join(" ")}`, side, first: path[0], name: name ?? lineText(path), line: path };
}

/** "1. e4 c5 2. Nf3" */
export function lineText(path: readonly string[]) {
  return path.map((move, index) => (index % 2 === 0 ? `${index / 2 + 1}. ${move}` : move)).join(" ");
}

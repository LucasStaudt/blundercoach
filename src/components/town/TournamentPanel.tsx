"use client";

import { useEffect, useRef } from "react";
import { ActionButton } from "@/components/board/MatchPanel";
import type { Hero, Road } from "@/core/road/road";
import { STORY_END, TOURNAMENT } from "@/core/road/story";
import { ROUNDS, roundsPlayed, writePoints, type Pairing } from "@/core/road/tournament";
import { nameOf, rowsAfter } from "./standings";

interface TournamentPanelProps {
  road: Road;
  hero: Hero;
  onClose: () => void;
}

/** A folha do torneio: a tabela, o que aconteceu na última rodada e quem joga com quem na próxima. */
export function TournamentPanel({ road, hero, onClose }: TournamentPanelProps) {
  const box = useRef<HTMLElement>(null);
  const played = roundsPlayed(road);
  const over = played === ROUNDS.length;
  useEffect(() => {
    box.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="absolute inset-0 z-2 flex items-center justify-center p-3">
      <section
        ref={box}
        role="dialog"
        aria-label={TOURNAMENT.title}
        tabIndex={-1}
        onKeyDown={(event) => event.key === "Escape" && onClose()}
        className="flex max-h-full w-full max-w-3xl flex-col border-4 border-ink bg-paper outline-none"
      >
        <div className="min-h-0 overflow-y-auto p-4 sm:p-5">
          <h2 className="font-display text-2xl leading-tight">{over ? STORY_END.title : TOURNAMENT.title}</h2>
          <p className="mt-1 leading-snug">
            {over
              ? "Three wins out of three. The regional trophy is yours."
              : played === 0
                ? TOURNAMENT.welcome
                : `Round ${played} of ${ROUNDS.length} is over. You won, so you play on.`}
          </p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <section>
              <h3 className="font-display text-lg">{played === 0 ? "Players" : over ? "Final standings" : "Standings"}</h3>
              <Standings played={played} hero={hero} />
            </section>
            <div className="grid content-start gap-4">
              {!over && <Games title={`Round ${played + 1}`} pairings={ROUNDS[played]} hero={hero} />}
              {played > 0 && <Games title={`Round ${played} results`} pairings={ROUNDS[played - 1]} hero={hero} done />}
            </div>
          </div>
        </div>
        <div className="shrink-0 border-t-2 border-ink px-4 pb-4 sm:px-5">
          <ActionButton onClick={onClose} main>
            {over ? "Take a bow" : "To the boards"}
          </ActionButton>
        </div>
      </section>
    </div>
  );
}

function Standings({ played, hero }: { played: number; hero: Hero }) {
  return (
    <table className="mt-1 w-full border-2 border-ink text-base">
      <thead className="bg-ink text-left text-paper">
        <tr>
          <th scope="col" className="w-8 py-1 pl-2">
            <span className="sr-only">Place</span>#
          </th>
          <th scope="col" className="py-1">
            Player
          </th>
          <th scope="col" className="py-1 pr-2 text-right">
            Points
          </th>
        </tr>
      </thead>
      <tbody>
        {rowsAfter(played, hero).map(({ id, place, name, points, you }) => (
          <tr key={id} className={`border-t border-ink/25 ${you ? "bg-gold font-bold" : ""}`}>
            <td className="py-0.5 pl-2 tabular-nums">{place}</td>
            <th scope="row" className={`py-0.5 text-left ${you ? "" : "font-normal"}`}>
              {name}
              {you && " (you)"}
            </th>
            <td className="py-0.5 pr-2 text-right font-bold tabular-nums">{writePoints(points)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

interface GamesProps {
  title: string;
  pairings: readonly Pairing[];
  hero: Hero;
  done?: boolean;
}

function Games({ title, pairings, hero, done = false }: GamesProps) {
  return (
    <section>
      <h3 className="font-display text-lg">{title}</h3>
      <ol className="mt-1 border-2 border-ink text-base">
        {pairings.map(({ players: [first, second], score }, board) => (
          <li
            key={first}
            className={`grid grid-cols-[1.5rem_1fr_auto_1fr] items-center gap-2 px-2 py-1 not-first:border-t not-first:border-ink/25 ${first === "you" ? "bg-gold font-bold" : ""}`}
          >
            <span className="tabular-nums">
              <span className="sr-only">Board </span>
              {board + 1}
            </span>
            <span>{nameOf(first, hero)}</span>
            <span className="text-center font-bold whitespace-nowrap tabular-nums">
              {done ? `${writePoints(score)} : ${writePoints(1 - score)}` : "vs"}
            </span>
            <span className="text-right">{nameOf(second, hero)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

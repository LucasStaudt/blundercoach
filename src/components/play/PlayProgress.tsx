"use client";

import Link from "next/link";
import { Panel } from "@/components/ui/Panel";
import { PLAY_BOTS } from "@/core/engine/playBots";
import type { RatedGame } from "@/core/progress/progress";
import { describeGame } from "./gameText";
import { Marks } from "./Marks";
import { PlayerRating } from "./PlayerRating";
import { RatingChart } from "./RatingChart";
import { useProgress } from "./useProgress";

const RECENT = 5;

export function LatestGames({ games, powers = false }: { games: readonly RatedGame[]; powers?: boolean }) {
  return (
    <ol className="mt-2 overflow-hidden rounded-lg bg-stone-50">
      {games
        .slice(-RECENT)
        .reverse()
        .map((game) => (
          <li key={game.at} className="flex justify-between gap-3 px-3 py-1 even:bg-stone-100">
            <span className="first-letter:uppercase">{describeGame(game, powers)}</span>
            <span>{game.rating}</span>
          </li>
        ))}
    </ol>
  );
}

/** Como a pessoa vem evoluindo no Play: rating, partidas e marcas. */
export function PlayProgress() {
  const progress = useProgress();
  if (!progress) return <Panel className="min-h-96 p-5">{null}</Panel>;
  const { games, marks } = progress;
  const total = Object.values(marks).reduce((sum, count) => sum + count, 0);
  return (
    <Panel id="play" className="p-5">
      <h2 className="font-display text-2xl">Play</h2>
      {progress.rating && <PlayerRating progress={progress} />}
      {games.length > 1 && (
        <div className="mt-4">
          <RatingChart points={games.map((game) => ({ rating: game.rating, note: describeGame(game) }))} unit="game" />
        </div>
      )}
      {games.length === 0 ? (
        <p className="mt-4">
          Play a game to get your rating.{" "}
          <Link href="/play" className="font-bold underline">
            Choose an opponent
          </Link>
        </p>
      ) : (
        <>
          <h3 className="mt-5 font-bold">Latest games</h3>
          <LatestGames games={games} />
        </>
      )}
      <h3 className="mt-5 font-bold">
        Pawns won: {total} of {PLAY_BOTS.length * 3}
      </h3>
      <ul className="mt-2 grid gap-x-8 gap-y-2 sm:grid-cols-2">
        {PLAY_BOTS.map(({ id, name }) => (
          <li key={id} className="flex items-center justify-between gap-3">
            {name}
            <Marks count={marks[id]} />
          </li>
        ))}
      </ul>
    </Panel>
  );
}

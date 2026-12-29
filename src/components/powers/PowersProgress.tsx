"use client";

import Link from "next/link";
import { describeGame } from "@/components/play/gameText";
import { RatingBox } from "@/components/play/PlayerRating";
import { LatestGames } from "@/components/play/PlayProgress";
import { RatingChart } from "@/components/play/RatingChart";
import { useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";

/** Como a pessoa vem evoluindo no modo Powers. */
export function PowersProgress() {
  const powers = useProgress()?.elements;
  if (!powers) return null;
  const { rating, games } = powers;
  return (
    <Panel id="powers" className="p-5">
      <h2 className="font-display text-2xl">Powers</h2>
      {rating && (
        <RatingBox title="Your Powers rating" rating={rating}>
          {games.length} rated {games.length === 1 ? "game" : "games"}
        </RatingBox>
      )}
      {games.length > 1 && (
        <div className="mt-4">
          <RatingChart points={games.map((game) => ({ rating: game.rating, note: describeGame(game, true) }))} unit="game" />
        </div>
      )}
      {games.length === 0 ? (
        <p className="mt-3">
          Finish a game to get your Powers rating.{" "}
          <Link href="/powers" className="font-bold underline">
            Pick your power
          </Link>
        </p>
      ) : (
        <>
          <h3 className="mt-5 font-bold">Latest games</h3>
          <LatestGames powers games={games} />
        </>
      )}
    </Panel>
  );
}

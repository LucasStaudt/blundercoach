"use client";

import Link from "next/link";
import { RatingBox } from "@/components/play/PlayerRating";
import { dayOf, RatingChart } from "@/components/play/RatingChart";
import { useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { FAMOUS } from "@/core/tactics/famous";
import { tacticsHistory } from "@/core/tactics/record";
import { Eyes } from "./EyesCard";

/** Como a pessoa vem evoluindo nas táticas. */
export function TacticsProgressPanel() {
  const tactics = useProgress()?.tactics;
  if (!tactics) return null;
  const { rating, attempts, famous } = tactics;
  const history = tacticsHistory(tactics);
  const count = (best: "alone" | "helped") => famous.filter((result) => result.best === best).length;
  return (
    <Panel id="tactics" className="p-5">
      <h2 className="font-display text-2xl">Tactics</h2>
      {rating && (
        <RatingBox title="Your tactics rating" rating={rating}>
          {attempts.length} {attempts.length === 1 ? "position" : "positions"}
        </RatingBox>
      )}
      {history.length > 1 && (
        <div className="mt-4">
          <RatingChart
            points={history.map(({ at, id, rating }) => ({
              rating,
              note: FAMOUS.find((one) => one.id === id)?.title ?? dayOf(at),
            }))}
            unit="position"
          />
        </div>
      )}
      {attempts.length > 0 ? (
        <>
          <h3 className="mt-5 font-bold">Your eyes</h3>
          <Eyes tactics={tactics} />
        </>
      ) : (
        <p className="mt-3">
          Is it a real chance or a ghost?{" "}
          <Link href="/tactics" className="font-bold underline">
            Try a position
          </Link>
        </p>
      )}
      <h3 className="mt-5 font-bold">Famous positions</h3>
      <p>
        {count("alone")} of {FAMOUS.length} won on your own{count("helped") > 0 && `, and ${count("helped")} with help`}.{" "}
        <Link href="/tactics/famous" className="font-bold underline">
          Choose one
        </Link>
      </p>
    </Panel>
  );
}

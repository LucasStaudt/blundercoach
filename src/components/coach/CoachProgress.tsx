"use client";

import Link from "next/link";
import { RatingBox } from "@/components/play/PlayerRating";
import { dayOf, RatingChart } from "@/components/play/RatingChart";
import { useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { Habits } from "./Habits";

/** Como a pessoa vai com o treinador: rating, tentativas e erros que se repetem. */
export function CoachProgress() {
  const progress = useProgress();
  if (!progress) return null;
  const { coach, openings } = progress;
  const learned = openings.filter(({ streak }) => streak > 0).length;
  const tries = coach.games.flatMap(({ mistakes }) => mistakes).filter(({ solved }) => solved !== null);
  const right = tries.filter(({ solved }) => solved).length;
  return (
    <Panel id="coach" className="p-5">
      <h2 className="font-display text-2xl">Coach</h2>
      {coach.rating && (
        <RatingBox title="Your coach rating" rating={coach.rating}>
          {tries.length} {tries.length === 1 ? "position" : "positions"} tried
        </RatingBox>
      )}
      {coach.history.length > 1 && (
        <div className="mt-4">
          <RatingChart points={coach.history.map(({ at, rating }) => ({ rating, note: dayOf(at) }))} unit="position" />
        </div>
      )}
      {tries.length > 0 && (
        <p className="mt-3">
          You fixed {right} of {tries.length} {tries.length === 1 ? "position" : "positions"} on your first try.
        </p>
      )}
      {coach.games.length > 0 ? (
        <Habits coach={coach} />
      ) : (
        <p className="mt-3">
          Your coach hasn&apos;t seen a game of yours yet.{" "}
          <Link href="/coach" className="font-bold underline">
            Bring one
          </Link>
        </p>
      )}
      <h3 className="mt-5 font-bold">Openings</h3>
      <p>
        {learned > 0 && `You know an answer in ${learned} opening ${learned === 1 ? "position" : "positions"}. `}
        <Link href="/coach/openings" className="font-bold underline">
          {learned > 0 ? "Keep training" : "Train your openings"}
        </Link>
      </p>
    </Panel>
  );
}

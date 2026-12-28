"use client";

import Link from "next/link";
import { dayOf, RatingChart } from "@/components/play/RatingChart";
import { useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { estimateHistory, estimateRating, GAMES_FOR_ESTIMATE } from "@/core/progress/form";

/** O rating que o computador acha que a pessoa tem, olhando só os lances dela. */
export function EstimateCard() {
  const form = useProgress()?.form;
  if (!form) return null;
  const estimate = estimateRating(form);
  const history = estimateHistory(form);
  const missing = GAMES_FOR_ESTIMATE - form.length;
  return (
    <Panel className="p-5">
      <h2 className="font-display text-2xl">What the computer thinks</h2>
      {estimate ? (
        <>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3">
            <strong className="font-display text-5xl font-normal">{estimate.rating}</strong>
            <span>
              probably between {estimate.low} and {estimate.high}
            </span>
          </p>
          <p className="mt-2">
            It looks at your moves, not at who won: how much each one gives away, in your last games in Play and the
            ones you bring to your coach.
          </p>
          {history.length > 1 && (
            <div className="mt-4">
              <RatingChart
                points={history.map(({ at, rating }) => ({ rating, note: dayOf(at) }))}
                unit="game"
                first={GAMES_FOR_ESTIMATE}
              />
            </div>
          )}
        </>
      ) : (
        <>
          <p className="mt-2">
            The computer can guess your rating from the quality of your moves. It needs {GAMES_FOR_ESTIMATE} games
            to say something useful{form.length > 0 && `, and it has seen ${form.length}`}.
          </p>
          <p className="mt-2">
            <Link href="/play" className="font-bold underline">
              Play {missing} more {missing === 1 ? "game" : "games"} without help
            </Link>{" "}
            or{" "}
            <Link href="/coach" className="font-bold underline">
              bring them to your coach
            </Link>
            .
          </p>
        </>
      )}
      <p className="mt-3 text-base text-ink-soft">
        Our own estimate, meant to be close to Chess.com ratings. Tested on real games between people, it was often off
        by a couple of hundred points.
      </p>
    </Panel>
  );
}

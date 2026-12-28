"use client";

import { CampaignMedals } from "@/components/road/DifficultyPicker";
import Link from "next/link";
import { RatingChart } from "@/components/play/RatingChart";
import { Letters } from "@/components/road/Letters";
import { writePlace } from "@/components/road/placeText";
import { useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { DUEL_IDS } from "@/core/chess/duel";
import { chapterOf, ratingOf, START_RATING, storyWins } from "@/core/road/road";
import { yourPlace } from "@/core/road/rankings";
import { STORY } from "@/core/road/story";
import { titleAt } from "@/core/road/titles";

/** Até onde o herói chegou, com o rating dele depois de cada duelo. */
export function RoadProgress() {
  const road = useProgress()?.road;
  if (!road) return null;
  const { hero, won } = road;
  const title = titleAt(ratingOf(road));
  const place = yourPlace(road, chapterOf(road));
  const things = won.flatMap((duel) => {
    const { prize } = STORY[duel];
    return "name" in prize ? [prize] : [];
  });
  return (
    <Panel id="road-to-gm" className="p-5">
      <h2 className="font-display text-2xl">Road To GM</h2>
      <CampaignMedals road={road}/>
      <Link href="/road-to-gm" className="mt-2 inline-block font-bold underline">Choose difficulty</Link>
      {hero ? (
        <>
          <div className="mt-3 flex items-center justify-between gap-3 border-2 border-ink bg-board-light px-3 py-2">
            <div>
              <h3 className="font-bold">
                <Letters letters={title.letters} />
                {hero.name}
              </h3>
              <p className="text-base">
                {title.name}
                {place && `, ${writePlace(place)}`}
              </p>
              <p className="text-base">
                {storyWins(road)} of {DUEL_IDS.length} duels won
              </p>
            </div>
            <strong className="font-display text-3xl font-normal">{ratingOf(road)}</strong>
          </div>
          {won.length > 0 && (
            <div className="mt-4">
              <RatingChart
                points={[
                  { rating: START_RATING, note: "the day you arrived" },
                  ...won.map((duel, index) => ({ rating: ratingOf({ hero, won: won.slice(0, index + 1) }), note: `won "${STORY[duel].title}"` })),
                ]}
                unit="duel"
                first={0}
              />
            </div>
          )}
          {things.length > 0 && (
            <>
              <h3 className="mt-5 font-bold">Things you&apos;ve won</h3>
              <dl className="mt-2 grid max-h-72 gap-px overflow-y-auto border-2 border-ink" tabIndex={0}>
                {things.map(({ name, text }) => (
                  <div key={name} className="px-3 py-1.5 leading-snug even:bg-board-light">
                    <dt className="font-bold">{name}</dt>
                    <dd className="text-base">{text}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          <p className="mt-3">
            <Link href="/road-to-gm/town" className="font-bold underline">
              Back to the town
            </Link>
          </p>
        </>
      ) : (
        <p className="mt-3">
          Your hero starts at {START_RATING}, with a king and some pawns.{" "}
          <Link href="/road-to-gm" className="font-bold underline">
            Create your hero
          </Link>
        </p>
      )}
    </Panel>
  );
}

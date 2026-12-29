"use client";

import { CampaignMedals } from "@/components/road/DifficultyPicker";
import { useStoryRatings } from "@/components/road/useFide";
import Link from "next/link";
import { RatingChart } from "@/components/play/RatingChart";
import { Letters } from "@/components/road/Letters";
import { writePlace } from "@/components/road/placeText";
import { useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { DUEL_IDS } from "@/core/chess/duel";
import { chapterOf, peakOf, ratingOf, START_RATING, storyWins } from "@/core/road/road";
import { yourPlace } from "@/core/road/rankings";
import { roundOf } from "@/core/road/tournament";
import { STORY } from "@/core/road/story";
import { titleAt } from "@/core/road/titles";

/** Até onde o herói chegou, com o rating dele depois de cada duelo. */
export function RoadProgress() {
  const road = useProgress()?.road;
  const ratings = useStoryRatings(road?.hero?.country);
  if (!road) return null;
  const { hero, won } = road;
  const title = titleAt(peakOf(road));
  const place = yourPlace(road, chapterOf(road), ratings);
  const things = won.flatMap((duel) => {
    const { prize } = STORY[duel];
    const items = "name" in prize ? [prize] : [];
    const event = roundOf(duel);
    if (event && event.round === event.tournament.rounds.length) {
      items.push({name: event.tournament.title+" gold medal", text:event.tournament.trophy});
    }
    return items;
  });
  return (
    <Panel id="road-to-gm" className="p-5">
      <h2 className="font-display text-2xl">Road To GM</h2>
      <CampaignMedals road={road}/>
      <Link href="/road-to-gm" className="text-link">Choose difficulty</Link>
      {hero ? (
        <>
          <div className="note mt-3 flex items-center justify-between gap-3">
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
                {storyWins(road)} of {DUEL_IDS.length} stages cleared
              </p>
            </div>
            <strong className="font-display text-3xl tabular-nums">{ratingOf(road)}</strong>
          </div>
          {won.length > 0 && (
            <div className="mt-4">
              <RatingChart
                points={[
                  { rating: START_RATING, note: "the day you arrived" },
                  ...won.map((duel, index) => ({ rating: ratingOf({ hero, won: won.slice(0, index + 1) }), note: `cleared "${STORY[duel].title}"` })),
                  { rating: ratingOf(road), note: "current rating" },
                ]}
                unit="duel"
                first={0}
              />
            </div>
          )}
          {things.length > 0 && (
            <>
              <h3 className="mt-5 font-bold">Things you&apos;ve won</h3>
              <dl className="mt-2 grid max-h-72 overflow-y-auto rounded-lg bg-stone-50" tabIndex={0}>
                {things.map(({ name, text }) => (
                  <div key={name} className="px-3 py-1.5 leading-snug even:bg-stone-100">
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

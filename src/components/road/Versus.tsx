import type { Seed } from "@/core/road/field";
import { useStoryRatings } from "@/components/road/useFide";
import { personIn, type PersonId } from "@/core/road/people";
import { placeOf, standingOf, yourPlace } from "@/core/road/rankings";
import { peakOf, ratingOf, type Hero, type Road } from "@/core/road/road";
import { titleAt, type Title } from "@/core/road/titles";
import { PlayerFlag } from "@/components/town/PlayerFlag";
import { Letters } from "./Letters";
import { writePlace } from "./placeText";

interface VersusProps {
  seed?: Seed;
  rival: PersonId;
  road: Road;
  hero: Hero;
  chapter: number;
}

/** Quem é quem no duelo: título, nome, rating e lugar na lista. */
export function Versus({ seed, rival, road, hero, chapter }: VersusProps) {
  const standing = seed ?? standingOf(rival, chapter);
  const place = placeOf(rival, road, chapter);
  const yours = yourPlace(road, chapter, useStoryRatings(hero.country));
  const title = titleAt(peakOf(road));
  return (
    <dl className="mt-4 overflow-hidden rounded-lg bg-stone-50 leading-tight">
      <Player
        country={seed?.country}
        name={seed?.name ?? personIn(rival, chapter).name}
        letters={standing?.letters}
        rating={standing?.rating}
        note={seed ? "Simulated opponent" : place ? writePlace(place) : standing ? "Story opponent" : "Played before ratings existed"}
      />
      <Player country={hero.country} name={hero.name} letters={title.letters} rating={ratingOf(road)} note={yours ? writePlace(yours) : title.name} you />
    </dl>
  );
}

interface PlayerProps {
  country?: string;
  name: string;
  letters?: Title["letters"];
  rating?: number;
  note: string;
  you?: boolean;
}

function Player({ country, name, letters, rating, note, you = false }: PlayerProps) {
  return (
    <div className={`flex items-center justify-between gap-3 px-3 py-2.5 ${you ? "border-t border-ink/5 bg-[#e4f3ef]" : ""}`}>
      <dt className="min-w-0">
        <strong className="block truncate">
          <Letters letters={letters} />
          {country && <PlayerFlag country={country}/>}{name}
          {you && <span className="sr-only"> (you)</span>}
        </strong>
        <span className="text-sm text-ink-soft">{note}</span>
      </dt>
      {rating !== undefined && (
        <dd className="font-display text-xl tabular-nums">
          <span className="sr-only">Rating </span>
          {rating}
        </dd>
      )}
    </div>
  );
}

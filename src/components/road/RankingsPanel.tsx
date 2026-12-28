"use client";

import { useEffect, useRef, useState } from "react";
import { flagOf } from "@/components/town/flag";
import { useModal } from "@/components/ui/useModal";
import { LIST_SIZE, scopesIn, topOf, yourPlace, type Entry, type Scope } from "@/core/road/rankings";
import { ratingOf, type Hero, type Road } from "@/core/road/road";
import { titleAt, TITLES } from "@/core/road/titles";
import { ChessAtlas } from "./ChessAtlas";
import { Letters } from "./Letters";

const TABS: Record<Scope | "titles" | "atlas", string> = {
  city: "City",
  region: "Region",
  country: "Country",
  world: "World",
  galaxy: "Galaxy",
  titles: "Titles",
  atlas: "Atlas",
};

interface RankingsPanelProps {
  road: Road;
  hero: Hero;
  chapter: number;
  onClose: () => void;
}

/** Os Top 100 da história e a escada de títulos. */
export function RankingsPanel({ road, hero, chapter, onClose }: RankingsPanelProps) {
  const modal = useModal(undefined, onClose);
  const [tab, setTab] = useState<keyof typeof TABS>(() => yourPlace(road, chapter)?.scope ?? "city");
  return (
    <div className="absolute inset-0 z-2 flex items-center justify-center p-3">
      <section
        {...modal}
        aria-label="Rankings"
        className="flex h-full max-h-[44rem] w-full max-w-xl flex-col border-4 border-ink bg-paper shadow-none! outline-none!"
      >
        <div className="flex shrink-0 flex-wrap gap-1.5 border-b-2 border-ink p-2 sm:p-3">
          {[...scopesIn(chapter), "titles" as const, "atlas" as const].map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === tab}
              onClick={() => setTab(option)}
              className={`min-h-11 border-2 border-ink px-2 text-base sm:px-2.5 font-bold ${option === tab ? "bg-gold" : "hover:bg-board-light"}`}
            >
              {TABS[option]}
            </button>
          ))}
          <button type="button" onClick={onClose} className="ml-auto min-h-11 border-2 border-ink bg-sun px-2 font-display sm:px-3 text-base hover:bg-gold">
            Close
          </button>
        </div>
        {tab === "atlas" ? <ChessAtlas home={hero.country}/> : tab === "titles" ? <Ladder road={road} /> : <Top key={tab} scope={tab} road={road} hero={hero} chapter={chapter} />}
      </section>
    </div>
  );
}

/** Um Top 100, que já abre no lugar da pessoa. */
function Top({ scope, road, hero, chapter }: { scope: Scope; road: Road; hero: Hero; chapter: number }) {
  const box = useRef<HTMLDivElement>(null);
  const you = useRef<HTMLTableRowElement>(null);
  const [entries] = useState(() => topOf(scope, road, chapter));
  const place = entries.findIndex(({ id }) => id === "you") + 1;
  useEffect(() => {
    const [list, row] = [box.current!, you.current];
    if (row) list.scrollTop = row.offsetTop - list.clientHeight / 2;
  }, []);

  return (
    <>
      <div className="shrink-0 px-4 pt-3 pb-2 leading-snug">
        <h2 className="font-display text-xl">{titleOf(scope, hero)}</h2>
        <p className="text-base">{summary(entries, place, road)}</p>
      </div>
      <div ref={box} tabIndex={0} className="relative min-h-0 flex-1 overflow-y-auto border-t-2 border-ink">
        <table className="w-full text-base">
          <thead className="sr-only">
            <tr>
              <th scope="col">Place</th>
              <th scope="col">Player</th>
              <th scope="col">Rating</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, index) => (
              <Row key={entry.id} entry={entry} place={index + 1} scope={scope} hero={hero} ref={entry.id === "you" ? you : undefined} />
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

interface RowProps {
  entry: Entry;
  place: number;
  scope: Scope;
  hero: Hero;
  ref?: React.Ref<HTMLTableRowElement>;
}

function Row({ entry: { id, name, rating, letters, country, known }, place, scope, hero, ref }: RowProps) {
  const you = id === "you";
  const flag = you ? flagOf(hero.country) : scope === "world" ? flagOf(country ?? hero.country) : null;
  return (
    <tr ref={ref} className={`not-first:border-t not-first:border-ink/20 ${you ? "bg-gold" : ""} ${known ? "font-bold" : ""}`}>
      <td className="w-11 py-1 pr-2 text-right tabular-nums">{place}</td>
      <th scope="row" className={`py-1 text-left ${known ? "" : "font-normal"}`}>
        {flag && (
          // eslint-disable-next-line @next/next/no-img-element -- são SVGs pequenos, que o next/image não melhora.
          <img src={flag} alt="" loading="lazy" className="mr-1.5 inline-block h-3.5 w-5 border max-sm:mr-1 border-ink/40 object-cover" />
        )}
        <Letters letters={letters} />
        {you ? `${hero.name} (you)` : name}
      </th>
      <td className="py-1 pr-3 text-right tabular-nums">{rating}</td>
    </tr>
  );
}

function titleOf(scope: Scope, hero: Hero) {
  if (scope !== "country" || !hero.country) return `${TABS[scope]} Top 100`;
  return `Top 100 of ${new Intl.DisplayNames(["en"], { type: "region" }).of(hero.country)}`;
}

/** Onde a pessoa está e quem é o próximo a passar. */
function summary(entries: readonly Entry[], place: number, road: Road) {
  if (!place) return `You're not on it yet. Number ${LIST_SIZE} has ${entries.at(-1)!.rating}, and you have ${ratingOf(road)}.`;
  if (place === 1) return "You're number 1. Nobody left to pass.";
  const above = entries[place - 2];
  return `You're number ${place}. Next to pass: ${above.name}, with ${above.rating}.`;
}

/** Os títulos, do começo ao topo, com o que falta. */
function Ladder({ road }: { road: Road }) {
  const rating = ratingOf(road);
  const current = titleAt(rating);
  return (
    <div tabIndex={0} className="min-h-0 flex-1 overflow-y-auto">
      <ol className="flex flex-col-reverse">
        {TITLES.map((title) => (
          <li
            key={title.name}
            aria-current={title === current || undefined}
            className={`flex items-center justify-between gap-3 border-b border-ink/20 px-4 py-2 leading-snug ${title === current ? "bg-gold" : ""}`}
          >
            <div>
              <strong>
                <Letters letters={title.letters} />
                {title.name}
                {title === current && " (you)"}
              </strong>
              {rating >= title.from && <p className="text-base">{title.text}</p>}
            </div>
            <span className="shrink-0 text-base font-bold tabular-nums">{rating >= title.from ? "Yours" : title.from}</span>
          </li>
        ))}
      </ol>
      <p className="px-4 py-3 text-base text-ink-soft">
        NM, FM, IM and GM are real chess titles, and these are the usual ratings for them. IM and GM also take three great tournaments, called norms. In this
        story you win them by winning duels, so they belong to your hero.
      </p>
    </div>
  );
}

"use client";

import { TrailIcon } from "@/components/ui/TrailIcon";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { flagOf } from "@/components/town/flag";
import { useModal } from "@/components/ui/useModal";
import { LIST_SIZE, projectRanking, scopesIn, topOf, yourPlace, type Entry, type Scope } from "@/core/road/rankings";
import { peakOf, ratingOf, type Hero, type Road } from "@/core/road/road";
import { titleAt, TITLES } from "@/core/road/titles";
import { ChessAtlas } from "./ChessAtlas";
import { useStoryRatings } from "./useFide";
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
  const ratings = useStoryRatings(hero.country);
  const [story, setStory] = useState(true);
  const [tab, setTab] = useState<keyof typeof TABS>(() => yourPlace(road, chapter, ratings)?.scope ?? "city");
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50 p-2 backdrop-blur-sm sm:p-4">
      <section
        {...modal}
        aria-label="Rankings"
        className="flex h-full max-h-[44rem] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-[#192f31] text-stone-100 shadow-2xl outline-none!"
      >
        <header className="flex shrink-0 items-center gap-3 px-4 py-1 sm:px-5 sm:py-2">
          <h2 className="mr-auto flex items-center gap-2 text-lg font-bold tracking-tight"><TrailIcon name="cup" className="size-5 text-amberlight" />Rankings</h2>
          <Link className="flex min-h-11 items-center gap-1 text-sm font-semibold text-mint hover:underline" href="/road-to-gm/players">
            Players <span aria-hidden="true">↗</span>
          </Link>
          <button type="button" aria-label="Close rankings" onClick={onClose}
            className="grid size-11 place-items-center rounded-lg text-2xl text-stone-300 hover:bg-white/10 hover:text-white">&times;</button>
        </header>
        <div className="flex shrink-0 overflow-x-auto border-b border-white/10 px-2 sm:px-4">
          {[...scopesIn(chapter), "titles" as const, "atlas" as const].map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === tab}
              onClick={() => setTab(option)}
              className="min-h-11 flex-auto border-b-2 border-transparent px-2 text-sm font-semibold text-stone-300 hover:text-white aria-pressed:border-amberlight aria-pressed:text-amberlight"
            >
              {TABS[option]}
            </button>
          ))}
        </div>
        {(tab === "world" || (tab === "country" && hero.country)) && (
          <div className="mx-4 mt-3 flex w-fit shrink-0 gap-1 rounded-lg bg-black/25 p-1">
            {["FIDE Classical", "Story"].map((label, i) => (
              <button key={label} type="button" aria-pressed={story === Boolean(i)}
                className="min-h-11 rounded-md px-3 text-sm font-semibold text-stone-300 hover:text-white aria-pressed:bg-[#26514f] aria-pressed:text-mint"
                onClick={() => setStory(Boolean(i))}>{label}</button>
            ))}
          </div>
        )}
        {tab === "country" && !hero.country ? <p className="p-4">Choose a country in your hero profile to see national rankings.</p>
          : tab === "world" || tab === "country"
          ? <RealRanking key={tab + String(story)} scope={tab} ratings={ratings} hero={hero} road={story ? road : undefined} />
          : tab === "atlas" ? <div className="min-h-0 overflow-y-auto bg-paper text-ink"><ChessAtlas home={hero.country}/></div> : tab === "titles" ? <Ladder road={road} /> : <Top key={tab} scope={tab} road={road} hero={hero} chapter={chapter} />}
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
      <div className="shrink-0 px-4 py-3 leading-snug">
        <h2 className="text-base font-semibold">Story · {titleOf(scope, hero)}</h2>
        <p className="mt-1 text-sm text-stone-300">{summary(entries, place, road)}</p>
      </div>
      <div ref={box} tabIndex={0} className="relative min-h-0 flex-1 overflow-y-auto">
        <table className="w-full text-sm sm:text-base">
          <RankingHead />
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

function RankingHead({ federation = false }: { federation?: boolean }) {
  return (
    <thead className="sticky top-0 bg-harbor text-left text-xs tracking-wide text-stone-300 uppercase">
      <tr>
        <th scope="col" className="w-12 py-2 text-center">#</th>
        <th scope="col">Player</th>
        {federation && <th scope="col">Fed.</th>}
        <th scope="col" className="pr-4 text-right">Rating</th>
      </tr>
    </thead>
  );
}

function RealRanking({ scope, ratings, hero, road }: {
  scope: "world" | "country";
  ratings: ReturnType<typeof useStoryRatings>;
  hero: Hero;
  road?: Road;
}) {
  const { edition, local } = ratings;
  const country = scope === "country" ? hero.country : undefined;
  const original = ratings[scope];
  const rating = road && ratingOf(road);
  const { rows, place } = projectRanking(original, road);
  const list = useRef<HTMLDivElement>(null);
  const you = useRef<HTMLTableRowElement>(null);
  useEffect(() => {
    if (list.current && you.current) list.current.scrollTop = you.current.offsetTop - list.current.clientHeight / 2;
  }, [place]);
  const region = country ? new Intl.DisplayNames(["en"], { type: "region" }).of(country) : "World";
  const [source, url] = !local ? ["FIDE", "https://ratings.fide.com/download_lists.phtml"]
    : !country ? ["WR Chess News", "https://wrchessnews.com/ratings"]
    : country === "BR" ? ["ChessHunter", "https://chesshunter.com/players/federation/bra"]
    : ["OpenPawn / GeorgeLiChess", "https://openpawn.org/ratings/countries"];
  return (
    <>
    {road && original.length > 0 && (
      <p className="px-4 pt-2 text-sm text-mint">
        Campaign rating {rating} · {place ? `Simulated rank #${place}` : `${original.at(-1)!.rating + 1 - ratingOf(road)} more points to enter this list`}
        {place && place > 1 && ` · Next up: ${original[place - 2].name} (${original[place - 2].rating})`}
      </p>
    )}
    <div ref={list} tabIndex={0} className="relative min-h-0 flex-1 overflow-y-auto">
      <table className="w-full text-sm sm:text-base">
        <caption className="px-4 py-3 text-left text-sm text-stone-300">
          <strong className="text-base text-white">{region} {rows.length === 100 ? "Top 100" : "leaders"} · {edition}</strong>{" · "}
          <a className="underline" target="_blank" rel="noreferrer" href={url}>{source}</a>
          {!rows.length && <span className="block">No verified entry in this edition.</span>}
        </caption>
        <RankingHead federation={!country} />
        <tbody>
          {rows.map(({ name, rating, fed, id }, index) => (
            <tr key={index} ref={index + 1 === place ? you : undefined}
              className={index + 1 === place ? "bg-[#26514f] text-mint" : "border-b border-white/5 hover:bg-white/5"}>
              <td className="w-12 py-2.5 text-center text-stone-400 tabular-nums">{index + 1}</td>
              <th scope="row" className="py-2.5 text-left font-medium">
                {index + 1 === place ? <strong>{name} (you)</strong> : id ? <a className="hover:underline" target="_blank" rel="noreferrer"
                  href={"https://ratings.fide.com/profile/" + id}>{name}</a> : name}
              </th>
              {!country && <td>{index + 1 === place ? hero.country : fed}</td>}
              <td className="py-2.5 pr-4 text-right font-semibold tabular-nums">{rating}</td>
            </tr>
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
    <tr ref={ref} className={`border-b border-white/5 ${you ? "bg-[#26514f] text-mint" : "hover:bg-white/5"} ${known ? "font-bold" : ""}`}>
      <td className="w-12 py-2.5 text-center text-stone-300 tabular-nums">{place}</td>
      <th scope="row" className={`py-1 text-left ${known ? "" : "font-normal"}`}>
        {flag && (
          // eslint-disable-next-line @next/next/no-img-element -- são SVGs pequenos, que o next/image não melhora.
          <img src={flag} alt="" loading="lazy" className="mr-1.5 inline-block h-3.5 w-5 border max-sm:mr-1 border-ink/40 object-cover" />
        )}
        <Letters letters={letters} />
        {you ? `${hero.name} (you)` : name}
      </th>
      <td className="py-2.5 pr-4 text-right font-semibold tabular-nums">{rating}</td>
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
  const current = titleAt(peakOf(road));
  return (
    <div tabIndex={0} className="min-h-0 flex-1 overflow-y-auto">
      <ol className="flex flex-col-reverse">
        {TITLES.map((title) => (
          <li
            key={title.name}
            aria-current={title === current || undefined}
            className={`flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 leading-snug ${title === current ? "bg-[#26514f]" : ""}`}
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
      <p className="px-4 py-3 text-sm text-stone-300">
        NM, FM, IM and GM are real chess titles, and these are the usual ratings for them. IM and GM also take three great tournaments, called norms. In this
        story you win them by winning duels, so they belong to your hero.
      </p>
    </div>
  );
}

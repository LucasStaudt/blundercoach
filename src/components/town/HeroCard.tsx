import { useStoryRatings } from "@/components/road/useFide";
import { PieceIcon, type PieceCode } from "@/components/board/PieceIcon";
import { PlayerFlag } from "./PlayerFlag";
import { Letters } from "@/components/road/Letters";
import { writePlace } from "@/components/road/placeText";
import type { DuelId } from "@/core/chess/duel";
import { yourPlace } from "@/core/road/rankings";
import Link from "next/link";
import { LABEL, difficultyOf, peakOf, ratingOf, goldOf, type Hero, type Road } from "@/core/road/road";
import { STORY } from "@/core/road/story";
import { titleAt } from "@/core/road/titles";

const NAMES: Partial<Record<PieceCode, string>> = { k: "king", p: "pawns", b: "bishops", n: "knights", r: "rooks", q: "queen" };

/** O time começa com o rei e os peões e cresce a cada rival vencido. */
function teamOf(won: readonly DuelId[]): PieceCode[] {
  return [...new Set<PieceCode>(["k", "p", ...won.flatMap((duel) => {
    const { prize } = STORY[duel];
    return "piece" in prize ? [prize.piece] : [];
  })])];
}

interface HeroCardProps {
  road: Road;
  hero: Hero;
  chapter: number;
  onEdit: () => void;
  onRankings: () => void;
}

/** O rating, o título, o lugar na lista e o time de quem joga, no canto da cidade. */
export function HeroCard({ road, hero, chapter, onEdit, onRankings }: HeroCardProps) {
  const team = teamOf(road.won);
  const rating = ratingOf(road);
  const title = titleAt(peakOf(road));
  const place = yourPlace(road, chapter, useStoryRatings(hero.country));
  return (
    <>
    <div className="flex min-h-11 w-full items-center gap-2 bg-harbor px-3 text-sm text-stone-100 shadow-md sm:hidden">
      <Link href="/road-to-gm" className="flex min-h-11 shrink-0 items-center font-bold text-amberlight underline" aria-label="Change campaign difficulty">{rating} · {LABEL[difficultyOf(road)]}</Link>
      <button type="button" aria-label="Edit hero" onClick={onEdit} className="min-h-11 min-w-0 flex-1 truncate text-left underline"><PlayerFlag country={hero.country}/>{hero.name}</button>
      <span className="shrink-0 text-amberlight">{goldOf(road)} gold</span>
      <button type="button" onClick={onRankings} className="min-h-11 shrink-0 underline">Top 100</button>
    </div>
    <div className="hidden overflow-hidden rounded-lg bg-paper leading-tight shadow-lg sm:flex">
      <div className="grid content-center bg-harbor px-3 text-amberlight text-center">
        <strong className="font-display text-2xl tabular-nums">{rating}</strong>
        <span className="text-sm">{goldOf(road)} gold</span>
        <Link href="/road-to-gm" className="grid min-h-11 content-center text-base font-bold underline" aria-label="Change campaign difficulty">{LABEL[difficultyOf(road)]}</Link>
      </div>
      <div className="py-1 pr-1 pl-3">
        <div className="flex items-center justify-between gap-2">
          <strong className="font-display">
            <Letters letters={title.letters} />
            <PlayerFlag country={hero.country}/>{hero.name}
          </strong>
          <button type="button" onClick={onEdit} className="min-h-11 px-2 text-base font-bold underline hover:bg-board-light">
            Edit<span className="sr-only"> hero</span>
          </button>
        </div>
        <div className="flex items-center justify-between gap-3 max-sm:hidden">
          {!title.letters && <span className="text-base">{title.name}</span>}
          <span role="img" aria-label={`Your team: ${team.map((piece) => NAMES[piece]).join(", ")}`} className="flex">
            {team.map((piece) => (
              <PieceIcon key={piece} piece={piece} className="size-6" />
            ))}
          </span>
        </div>
        <button
          type="button"
          onClick={onRankings}
          className="my-1 min-h-9 w-full rounded-md bg-[#edf4f2] px-2 text-sm font-semibold text-[#255653] hover:bg-[#dcebe7]"
        >
          {place ? writePlace(place) : "See the Top 100"}
        </button>
      </div>
    </div>
    </>
  );
}

import { PieceIcon, type PieceCode } from "@/components/board/PieceIcon";
import { PlayerFlag } from "./PlayerFlag";
import { Letters } from "@/components/road/Letters";
import { writePlace } from "@/components/road/placeText";
import type { DuelId } from "@/core/chess/duel";
import { yourPlace } from "@/core/road/rankings";
import Link from "next/link";
import { LABEL, difficultyOf, ratingOf, type Hero, type Road } from "@/core/road/road";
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
  const title = titleAt(rating);
  const place = yourPlace(road, chapter);
  return (
    <>
    <div className="flex min-h-10 w-full items-center gap-2 border border-[#bea066] bg-[#241d18]/95 px-2 text-sm text-[#fff1ce] shadow-md sm:hidden">
      <Link href="/road-to-gm" className="shrink-0 font-bold text-[#ffcf72] underline" aria-label="Change campaign difficulty">{rating} · {LABEL[difficultyOf(road)]}</Link>
      <button type="button" aria-label="Edit hero" onClick={onEdit} className="min-h-10 min-w-0 flex-1 truncate text-left underline"><PlayerFlag country={hero.country}/>{hero.name}</button>
      <button type="button" onClick={onRankings} className="min-h-10 shrink-0 underline">Top 100</button>
    </div>
    <div className="hidden border border-[#6a4826] bg-[#fff0cf]/95 leading-tight shadow-lg sm:flex">
      <div className="grid content-center border-r border-[#b79558] bg-[#34271d] text-[#ffdc8d] px-3 text-center">
        <strong className="font-display text-2xl font-normal tabular-nums">{rating}</strong>
        <Link href="/road-to-gm" className="text-base font-bold underline" aria-label="Change campaign difficulty">{LABEL[difficultyOf(road)]}</Link>
      </div>
      <div className="py-1 pr-1 pl-3">
        <div className="flex items-center justify-between gap-2">
          <strong className="font-display font-normal">
            <Letters letters={title.letters} />
            <PlayerFlag country={hero.country}/>{hero.name}
          </strong>
          <button type="button" onClick={onEdit} className="min-h-10 px-2 text-base font-bold underline hover:bg-board-light">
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
          className="my-1 min-h-8 w-full border border-[#785931] px-2 text-base font-bold hover:bg-gold"
        >
          {place ? writePlace(place) : "See the Top 100"}
        </button>
      </div>
    </div>
    </>
  );
}

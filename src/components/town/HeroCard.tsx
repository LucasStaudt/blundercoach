import { PieceIcon, type PieceCode } from "@/components/board/PieceIcon";
import type { DuelId } from "@/core/chess/duel";
import type { Hero, Road } from "@/core/road/road";
import { STORY } from "@/core/road/story";

const NAMES: Partial<Record<PieceCode, string>> = { k: "king", p: "pawns", b: "bishops", n: "knights", r: "rooks", q: "queen" };

/** O time começa com o rei e os peões e cresce a cada rival vencido. */
function teamOf(won: readonly DuelId[]): PieceCode[] {
  return [...new Set<PieceCode>(["k", "p", ...won.map((duel) => STORY[duel].prize.piece)])];
}

/** O nome e o time de quem joga, no canto da cidade. */
export function HeroCard({ road, hero, onEdit }: { road: Road; hero: Hero; onEdit: () => void }) {
  const team = teamOf(road.won);
  return (
    <div className="border-2 border-ink bg-paper py-1 pr-1 pl-3">
      <div className="flex items-center gap-2">
        <strong className="font-display font-normal">{hero.name}</strong>
        <button type="button" onClick={onEdit} className="min-h-10 px-2 text-base font-bold underline hover:bg-board-light">
          Edit hero
        </button>
      </div>
      <div role="img" aria-label={`Your team: ${team.map((piece) => NAMES[piece]).join(", ")}`} className="-ml-1 flex">
        {team.map((piece) => (
          <PieceIcon key={piece} piece={piece} className="size-8" />
        ))}
      </div>
    </div>
  );
}

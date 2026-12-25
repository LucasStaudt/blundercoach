import { PieceIcon } from "@/components/board/PieceIcon";
import type { Marks as MarkCount } from "@/core/progress/marks";

/** Três peões: os ganhos ficam em dourado, e os que faltam, apagados. */
export function Marks({ count = 0, large = false }: { count?: MarkCount | 0; large?: boolean }) {
  return (
    <span role="img" aria-label={`${count} of 3 pawns`} className="flex shrink-0">
      {[1, 2, 3].map((mark) => (
        <span key={mark} className={large ? "size-10" : "size-5"}>
          <PieceIcon piece="p" className={`size-full ${mark <= count ? "[&_*]:fill-gold" : "opacity-30"}`} />
        </span>
      ))}
    </span>
  );
}

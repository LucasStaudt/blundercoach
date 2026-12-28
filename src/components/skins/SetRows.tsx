import type { SetId } from "@/core/skins/skins";
import { CODES, SkinIcon } from "./SkinShape";

/** Um conjunto inteiro sobre casas de tabuleiro: brancas em cima, pretas embaixo. */
export function SetRows({ set, name }: { set: SetId; name: string }) {
  return (
    <div role="img" aria-label={`The six ${name} pieces in white and black`} className="grid grid-cols-6">
      {(["white", "black"] as const).flatMap((color, row) =>
        CODES.map((piece, column) => (
          <SkinIcon
            key={`${color}-${piece}`}
            set={set}
            piece={piece}
            color={color}
            className={`aspect-square w-full p-[4%] ${(row + column) % 2 ? "bg-board-dark" : "bg-board-light"}`}
          />
        )),
      )}
    </div>
  );
}

import { BoardPreview } from "@/components/board/BoardPreview";
import { POWERS_BOARD } from "@/config/samples";
import type { Terrain } from "@/core/elements/game";
import { TerrainShape } from "./elementArt";

const GROUND: [file: number, rank: number, terrain: Terrain][] = [
  [3, 4, { kind: "fire" }],
  [4, 4, { kind: "fire" }],
  [2, 4, { kind: "rock" }],
  [5, 5, { kind: "rock" }],
  [4, 5, { kind: "warning", of: "fire", in: 4, flow: 1 }],
];

/** O cartão do modo Powers na página inicial. */
export function LivingBoardPreview() {
  return (
    <BoardPreview {...POWERS_BOARD}>
      {GROUND.map(([file, rank, terrain]) => (
        <svg key={`${file}${rank}`} x={file * 45} y={(8 - rank) * 45} width="45" height="45" viewBox="0 0 45 45">
          <TerrainShape terrain={terrain} />
        </svg>
      ))}
    </BoardPreview>
  );
}

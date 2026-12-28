import { SkinShape } from "@/components/skins/SkinShape";
import type { BadgeId } from "@/core/badges/badges";
import { COACH, TIME } from "./coach";
import { GOLD, GROUND, Line, MINT, Shape, type BadgeArt } from "./draw";
import { PLAY } from "./play";
import { ROAD } from "./road";
import { TACTICS } from "./tactics";

const SHELF = [["pixels", 33, 24], ["kitties", 60, 24], ["ghosts", 33, 58], ["invaders", 60, 58]] as const;

export const ART: Record<BadgeId, BadgeArt> = {
  ...ROAD,
  ...PLAY,
  ...TACTICS,
  ...COACH,
  ...TIME,
  collector: {
    back: GROUND,
    scene: (
      <>
        <Shape d="M27 20H93V96H27z" fill={MINT} width={4} />
        {SHELF.map(([set, x, y]) => (
          <g key={set} transform={`translate(${x} ${y + 3}) scale(.58)`}>
            <SkinShape set={set} piece="k" />
          </g>
        ))}
        <Line d="M27 53H93M27 88H93" width={8} />
        <Line d="M29 53H91M29 88H91" fill={GOLD} width={3} />
      </>
    ),
  },
};

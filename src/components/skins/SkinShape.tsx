import type { PieceRenderObject } from "react-chessboard";
import { PieceShape, type PieceCode } from "@/components/board/PieceIcon";
import type { SetId } from "@/core/skins/skins";
import { GHOSTS } from "./art/ghosts";
import { INK } from "./art/ink";
import { INVADERS } from "./art/invaders";
import { IRON } from "./art/iron";
import { KITTIES } from "./art/kitties";
import type { PieceArt } from "./art/layers";
import { ORIGAMI } from "./art/origami";
import { PIXELS } from "./art/pixels";

/** O conjunto do clube é o desenho comum do site, em PieceIcon. */
const ART: Record<Exclude<SetId, "club">, PieceArt> = {
  pixels: PIXELS,
  kitties: KITTIES,
  origami: ORIGAMI,
  ghosts: GHOSTS,
  iron: IRON,
  ink: INK,
  invaders: INVADERS,
};

interface SkinProps {
  set: SetId;
  piece: PieceCode;
  color?: "white" | "black";
}

/** Uma peça de qualquer conjunto. Use dentro de um <svg> de 45 x 45. */
export function SkinShape({ set, piece, color = "white" }: SkinProps) {
  if (set === "club") return <PieceShape piece={piece} color={color} />;
  const art = ART[set];
  const palette = art[color];
  return (
    <g
      transform="scale(.45)"
      strokeLinejoin="round"
      strokeLinecap="round"
      shapeRendering={art.crisp ? "crispEdges" : undefined}
    >
      {art.pieces[piece].map(({ d, fill, stroke, width, shift }, index) => (
        <path
          key={index}
          d={d}
          fill={fill ? palette[fill] : "none"}
          stroke={stroke && palette[stroke]}
          strokeWidth={width}
          transform={shift && `translate(${shift.join(" ")})`}
        />
      ))}
    </g>
  );
}

export function SkinIcon({ className, ...shape }: SkinProps & { className?: string }) {
  return (
    <svg viewBox="0 0 45 45" aria-hidden="true" className={className}>
      <SkinShape {...shape} />
    </svg>
  );
}

export const CODES: readonly PieceCode[] = ["k", "q", "r", "b", "n", "p"];

function render(set: SetId): PieceRenderObject {
  return Object.fromEntries(
    CODES.flatMap((piece) =>
      (["white", "black"] as const).map((color) => [
        `${color[0]}${piece.toUpperCase()}`,
        () => <SkinIcon set={set} piece={piece} color={color} className="size-full" />,
      ]),
    ),
  );
}

/** As peças de cada conjunto, no formato do react-chessboard. Prontas, para não mudar a cada desenho. */
export const PIECES_OF = Object.fromEntries(
  (["club", ...Object.keys(ART)] as SetId[]).map((set) => [set, render(set)]),
) as Record<SetId, PieceRenderObject>;

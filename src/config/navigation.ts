import type { PieceCode } from "@/components/board/PieceIcon";

export interface Mode {
  href: "/play" | "/tactics" | "/coach" | "/powers" | "/road-to-gm";
  name: string;
  /** A peça que marca o modo no menu e no perfil. */
  piece: PieceCode;
  summary: string;
  /** O que o botão do cartão diz na página inicial. */
  action: string;
}

/** Modos de jogo, na ordem em que aparecem no menu e na página inicial. */
export const MODES: Mode[] = [
  {
    href: "/play",
    name: "Play",
    piece: "p",
    summary: "A game against the computer, at the level you choose. No account needed.",
    action: "Play a game",
  },
  {
    href: "/tactics",
    name: "Tactics",
    piece: "r",
    summary: "Find the winning move, if there is one. Sometimes it's only a ghost, and that's yours to spot.",
    action: "Trust your eyes",
  },
  {
    href: "/coach",
    name: "Coach",
    piece: "b",
    summary: "Play a coach who learns your game, stops you when you slip, and helps you fix it.",
    action: "Meet your coach",
  },
  {
    href: "/powers",
    name: "Powers",
    piece: "q",
    summary: "Chess on a living board. Command fire, water, earth or air, and mind the lava.",
    action: "Pick your element",
  },
  {
    href: "/road-to-gm",
    name: "Road To GM",
    piece: "n",
    summary: "A chess RPG in 3D. Start with just a king and pawns, and win the other pieces.",
    action: "Enter the town",
  },
];

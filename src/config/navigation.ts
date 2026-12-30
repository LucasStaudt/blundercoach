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

export const play: Mode = {
  href: "/play",
  name: "Play",
  piece: "p",
  summary: "Find a player online, invite a friend or take on a bot. No account needed.",
  action: "Play a game",
};

export const tactics: Mode = {
  href: "/tactics",
  name: "Tactics",
  piece: "r",
  summary: "Find the winning move, if there is one. Sometimes it's only a ghost, and that's yours to spot.",
  action: "Trust your eyes",
};

export const coach: Mode = {
  href: "/coach",
  name: "Coach",
  piece: "b",
  summary: "Play a coach who learns your game, stops you when you slip, and helps you fix it.",
  action: "Meet your coach",
};

export const powers: Mode = {
  href: "/powers",
  name: "Powers",
  piece: "q",
  summary: "Chess with one power: charge it with your moves, then unleash it on any square.",
  action: "Pick your power",
};

export const rpg: Mode = {
  href: "/road-to-gm",
  name: "Road To GM",
  piece: "n",
  summary: "A chess RPG in 3D. Start with just a king and pawns, and win the other pieces.",
  action: "Enter the town",
};

export const MODES: Mode[] = [rpg, coach, play, powers, tactics];

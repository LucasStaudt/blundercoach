export interface Mode {
  href: "/play" | "/coach" | "/road-to-gm";
  name: string;
  summary: string;
  /** O que o botão do cartão diz na página inicial. */
  action: string;
}

/** Modos de jogo, na ordem em que aparecem no menu e na página inicial. */
export const MODES: Mode[] = [
  {
    href: "/play",
    name: "Play",
    summary: "A game against the computer, at the level you choose. No account needed.",
    action: "Play a game",
  },
  {
    href: "/coach",
    name: "Coach",
    summary: "Bring your games and fix the mistakes you repeat, or train your openings.",
    action: "Meet your coach",
  },
  {
    href: "/road-to-gm",
    name: "Road To GM",
    summary: "A chess RPG in 3D. Start with just a king and pawns, and win the other pieces.",
    action: "Enter the town",
  },
];

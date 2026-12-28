/** Um degrau da subida. Os quatro últimos existem fora do jogo, com estes ratings; os outros são daqui. */
export interface Title {
  name: string;
  /** As letras na frente do nome. Só os títulos de verdade têm. */
  letters?: "NM" | "FM" | "IM" | "GM";
  /** O rating que dá o título. */
  from: number;
  /** O que muda na vida de quem ganha. */
  text: string;
}

export const TITLES: readonly Title[] = [
  { name: "Rookie", from: 0, text: "You know how the pawns move. Everybody started there." },
  { name: "Park player", from: 500, text: "The regulars know your name. Some of them even spell it right." },
  { name: "Club player", from: 1000, text: "The chess club gives you your own hook for your coat." },
  { name: "Expert", from: 2000, text: "Strangers ask you about their endgames. In elevators." },
  { name: "National Master", letters: "NM", from: 2200, text: "Two letters in front of your name. The baker writes them on your bread." },
  { name: "FIDE Master", letters: "FM", from: 2300, text: "Two new letters, and these work in every country. Bring an extra pen for autographs." },
  { name: "International Master", letters: "IM", from: 2400, text: "Only one title left above you. It has a very good view." },
  { name: "Grandmaster", letters: "GM", from: 2500, text: "The highest title in chess, and it's yours for life. The announcer says it just like in the dream. This time you're awake." },
];

/** O título de quem já chegou a este rating. */
export function titleAt(rating: number): Title {
  return TITLES.findLast(({ from }) => rating >= from) ?? TITLES[0];
}

/** O próximo degrau, ou null no topo. */
export function titleAfter(title: Title): Title | null {
  return TITLES[TITLES.indexOf(title) + 1] ?? null;
}

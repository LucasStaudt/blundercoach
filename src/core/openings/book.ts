import type { Color } from "../chess/game";

/** Um lance a partir de uma posição, com o que aconteceu nas partidas em que ele apareceu. */
interface Move {
  place: number;
  games: number;
  wins: Record<Color, number>;
}

/** Uma posição conhecida e para onde os lances dela levam. */
interface Place {
  name: string | null;
  /** Quantas linhas com nome passam por aqui. Zero quando a posição só é comum, sem nome. */
  lines: number;
  /** Quantas partidas passaram por aqui, com qualquer lance depois. */
  games: number;
  moves: ReadonlyMap<string, Move>;
}

/** As aberturas conhecidas, em uma árvore onde ordens de lances diferentes se encontram. */
export type Book = readonly Place[];

/** O formato de public/openings.json, montado por scripts/montar-aberturas.mjs. */
export interface PackedBook {
  /** Quantas partidas foram contadas. */
  games: number;
  names: string[];
  /** Cada lance é "Nf3 12 340 170 150": notação, posição, partidas, vitórias das brancas e das pretas. */
  nodes: [name: number, lines: number, moves: string, games: number][];
}

export function unpackBook({ names, nodes }: PackedBook): Book {
  return nodes.map(([name, lines, moves, games]) => ({
    name: names[name] ?? null,
    lines,
    games,
    moves: new Map(
      moves
        .split(",")
        .filter(Boolean)
        .map((entry) => {
          const [move, ...numbers] = entry.split(" ");
          const [place, games = 0, white = 0, black = 0] = numbers.map(Number);
          return [move, { place, games, wins: { white, black } }] as const;
        }),
    ),
  }));
}

/** O número da posição depois destes lances, ou null se ela não está entre as conhecidas. */
export function placeOf(book: Book, path: readonly string[]): number | null {
  let place = 0;
  for (const move of path) {
    const next: Move | undefined = book[place].moves.get(move);
    if (!next) return null;
    place = next.place;
  }
  return place;
}

function follow(book: Book, path: readonly string[]): Place | null {
  const place = placeOf(book, path);
  return place === null ? null : book[place];
}

/** Estes lances fazem parte de alguma abertura com nome? */
export function isKnown(book: Book, path: readonly string[]) {
  return (follow(book, path)?.lines ?? 0) > 0;
}

/** O nome mais exato que a linha já ganhou até aqui. */
export function nameOf(book: Book, path: readonly string[]): string | null {
  for (let length = path.length; length > 0; length--) {
    const name = follow(book, path.slice(0, length))?.name;
    if (name) return name;
  }
  return null;
}

/** Os lances desta posição: primeiro os que as pessoas mais jogam, depois os mais estudados. */
export function commonMoves(book: Book, path: readonly string[], limit = Infinity): string[] {
  const place = follow(book, path);
  if (!place) return [];
  return [...place.moves]
    .sort(([, a], [, b]) => b.games - a.games || book[b.place].lines - book[a.place].lines)
    .slice(0, limit)
    .map(([move]) => move);
}

/** Com menos partidas que isto, as porcentagens seriam quase só sorte. */
const ENOUGH_GAMES = 50;

export interface Popularity {
  move: string;
  /** De 0 a 1: em quantas das partidas que chegaram aqui este lance foi jogado. */
  share: number;
  /** De 0 a 1: quantas dessas partidas este lado venceu. Null quando são poucas para dizer. */
  wins: number | null;
}

/** O que as pessoas jogam nesta posição e quanto `side` vence com cada lance, do mais comum ao mais raro. */
export function popularityOf(book: Book, path: readonly string[], side: Color): Popularity[] {
  const place = follow(book, path);
  if (!place || place.games < ENOUGH_GAMES) return [];
  return [...place.moves]
    .filter(([, { games }]) => games > 0)
    .sort(([, a], [, b]) => b.games - a.games)
    .map(([move, { games, wins }]) => ({
      move,
      share: games / place.games,
      wins: games < ENOUGH_GAMES ? null : wins[side] / games,
    }));
}

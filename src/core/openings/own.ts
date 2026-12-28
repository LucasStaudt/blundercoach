import type { Color } from "../chess/game";
import type { OwnGame } from "../coach/notebook";
import { commonMoves, isKnown, nameOf, placeOf, popularityOf, type Book } from "./book";

/** Como foram as partidas da própria pessoa que passaram por um lance. */
export interface Tally {
  games: number;
  wins: number;
  draws: number;
}

/** Com menos partidas do que isso, um resultado é quase só sorte. */
export const GAMES_TO_TELL = 4;

/** Duas ordens de lances chegam à mesma posição quando o livro diz que chegam. */
function reaches(book: Book, line: readonly string[], path: readonly string[], place: number | null) {
  if (path.every((move, index) => line[index] === move)) return true;
  return place !== null && placeOf(book, line.slice(0, path.length)) === place;
}

/** O que foi jogado depois destes lances nas partidas da pessoa deste lado, e como terminou. */
export function ownMoves(book: Book, games: readonly OwnGame[], path: readonly string[], side: Color): Map<string, Tally> {
  const place = placeOf(book, path);
  const moves = new Map<string, Tally>();
  for (const { player, line, outcome } of games) {
    const move = line[path.length];
    if (player !== side || !move || !reaches(book, line, path, place)) continue;
    const { games, wins, draws } = moves.get(move) ?? { games: 0, wins: 0, draws: 0 };
    moves.set(move, {
      games: games + 1,
      wins: wins + (outcome === "win" ? 1 : 0),
      draws: draws + (outcome === "draw" ? 1 : 0),
    });
  }
  return moves;
}

/** O lance que a pessoa mais faz, e em quantas das vezes. */
export function usualMove(moves: ReadonlyMap<string, Tally>): { move: string; times: number; of: number } | null {
  const of = [...moves.values()].reduce((sum, { games }) => sum + games, 0);
  const [top] = [...moves].sort(([, a], [, b]) => b.games - a.games);
  return top ? { move: top[0], times: top[1].games, of } : null;
}

/** Uma linha em que a pessoa vence menos do que os outros. Termina no lance do adversário. */
export interface WeakLine {
  side: Color;
  path: readonly string[];
  name: string | null;
  tally: Tally;
  /** Quanto outras pessoas vencem ali, de 0 a 1. */
  usual: number;
}

/** Até onde procurar, em lances dos dois lados. */
const DEEPEST = 6;
/** Partidas imaginárias com o resultado comum, para poucas derrotas não parecerem um problema. */
const CAUTION = 4;
/** Quanto a pessoa fica abaixo do comum. Um empate vale meia vitória, para não parecer derrota. */
const shortfall = ({ games, wins, draws }: Tally, usual: number) =>
  usual - (wins + draws / 2 + CAUTION * usual) / (games + CAUTION);
/** Quanto a pessoa precisa vencer a menos para valer o aviso. */
const GAP = 0.05;

export function weakLines(book: Book, games: readonly OwnGame[]): WeakLine[] {
  const found: (WeakLine & { gap: number })[] = [];
  const seen = new Set<string>();
  for (const { player: side, line } of games) {
    for (let length = side === "white" ? 2 : 3; length <= Math.min(line.length, DEEPEST); length += 2) {
      const path = line.slice(0, length);
      const key = `${side} ${placeOf(book, path) ?? path.join(" ")}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const before = path.slice(0, -1);
      const last = path[length - 1];
      const tally = ownMoves(book, games, before, side).get(last);
      const usual = popularityOf(book, before, side).find(({ move }) => move === last)?.wins;
      if (!tally || tally.games < GAMES_TO_TELL || usual == null) continue;
      const gap = shortfall(tally, usual);
      if (gap >= GAP) found.push({ side, path, name: nameOf(book, path), tally, usual, gap });
    }
  }
  // De duas linhas em que uma continua a outra, fica só a que pesa mais.
  const starts = (a: readonly string[], b: readonly string[]) => a.every((move, index) => b[index] === move);
  return found
    .sort((a, b) => b.gap - a.gap)
    .filter(
      (line, index, all) =>
        !all.slice(0, index).some((one) => one.side === line.side && (starts(one.path, line.path) || starts(line.path, one.path))),
    );
}

/** Os lances que uma pessoa jogaria aqui com frequência. */
const COMMON = 0.05;
const STUDIED = 3;

/**
 * O que o treinador joga na abertura: de preferência, o que mais dá trabalho a esta pessoa. Sem
 * nada que se destaque, sorteia entre os lances comuns. `path` termina no lance dela.
 */
export function openingReply(
  book: Book,
  games: readonly OwnGame[],
  path: readonly string[],
  person: Color,
  random: () => number = Math.random,
): { move: string; tally: Tally | null } | null {
  const known = popularityOf(book, path, person);
  const own = ownMoves(book, games, path, person);
  const hard = known
    .flatMap(({ move, wins }) => {
      const tally = own.get(move);
      if (!tally || tally.games < GAMES_TO_TELL || wins === null) return [];
      return [{ move, tally, gap: shortfall(tally, wins) }];
    })
    .filter(({ gap }) => gap >= GAP)
    .sort((a, b) => b.gap - a.gap);
  if (hard[0]) return { move: hard[0].move, tally: hard[0].tally };
  const options = known.filter(({ share }) => share >= COMMON);
  if (options.length === 0) {
    // Poucas partidas passaram por aqui, mas ainda pode haver linhas estudadas.
    const studied = commonMoves(book, path).filter((move) => isKnown(book, [...path, move])).slice(0, STUDIED);
    const move = studied[Math.floor(random() * studied.length)];
    return move ? { move, tally: null } : null;
  }
  let ticket = random() * options.reduce((sum, { share }) => sum + share, 0);
  const { move } = options.find(({ share }) => (ticket -= share) < 0) ?? options[0];
  return { move, tally: null };
}

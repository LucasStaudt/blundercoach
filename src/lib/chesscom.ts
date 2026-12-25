/** Uma partida pública do Chess.com. */
export interface ChessComGame {
  url: string;
  pgn: string;
  /** Segundos, como o Chess.com manda. */
  endTime: number;
  timeClass: string;
  white: { username: string; rating: number };
  black: { username: string; rating: number };
}

const API = "https://api.chess.com/pub/player";
const LIMIT = 10;

export class PlayerNotFound extends Error {}

/** As últimas partidas de xadrez normal de alguém. Só dados públicos, sem senha. */
export async function recentGames(username: string): Promise<ChessComGame[]> {
  const player = encodeURIComponent(username.trim().toLowerCase());
  const { archives } = await get<{ archives: string[] }>(`${API}/${player}/games/archives`);
  const found: ChessComGame[] = [];
  // O arquivo do mês atual pode ter poucas partidas, então olhamos até três meses.
  for (const month of archives.slice(-3).reverse()) {
    if (!month.startsWith(`${API}/`)) continue;
    const { games } = await get<{ games: RawGame[] }>(month);
    const normal = games.filter(({ rules, pgn }) => rules === "chess" && pgn);
    found.push(...normal.reverse().map(toGame));
    if (found.length >= LIMIT) break;
  }
  return found.slice(0, LIMIT);
}

interface RawGame extends Pick<ChessComGame, "url" | "pgn" | "white" | "black"> {
  end_time: number;
  time_class: string;
  rules: string;
}

function toGame({ url, pgn, white, black, end_time, time_class }: RawGame): ChessComGame {
  return { url, pgn, white, black, endTime: end_time, timeClass: time_class };
}

async function get<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (response.status === 404) throw new PlayerNotFound();
  if (!response.ok) throw new Error(`O Chess.com respondeu ${response.status}.`);
  return response.json();
}

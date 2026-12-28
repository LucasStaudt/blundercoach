import { createGame, playNotation, turnOf, type Color, type Game } from "../chess/game";

/** Uma posição de uma partida que ficou famosa. A pessoa assume o lado de quem venceu e tenta vencer também. */
export interface FamousPosition {
  id: string;
  title: string;
  /** Quem venceu, o lado que a pessoa assume. */
  winner: string;
  loser: string;
  /** Cidade e ano. */
  when: string;
  before: string;
  /** O que aconteceu de verdade. Só aparece no fim. */
  after: string;
  /** A partida inteira, em notação padrão. */
  moves: string;
  /** Depois de quantos lances a pessoa assume. */
  from: number;
  /**
   * Quanto esta posição facilita uma vitória, em pontos de rating. Medido em partidas entre dois
   * adversários nossos da mesma força, começando daqui: cerca de 60 por posição.
   */
  edge: number;
}

/*
 * Só partidas anteriores a 1900, entre pessoas que morreram até 1900: os nomes de jogadores mais recentes
 * dependem de autorização. Os lances vêm de coleções públicas de partidas, e a posição de cada uma foi
 * conferida com o Stockfish: quem a pessoa assume está melhor. Os títulos e textos são nossos.
 */
export const FAMOUS = [
  {
    id: "opera",
    title: "A box at the opera",
    winner: "Paul Morphy",
    loser: "the Duke of Brunswick and Count Isouard",
    when: "Paris, 1858",
    before: "Morphy went to see an opera and ended up playing chess in the box, against two noblemen who chose their moves together. Black's king is still in the middle, and most of Black's pieces are asleep.",
    after: "Morphy gave up a knight for two pawns and brought every piece into the attack. He then gave up his queen too, and mated with the rook and bishop he had left.",
    moves: "e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#",
    from: 18,
    edge: 10,
  },
  {
    id: "hFile",
    title: "The open file",
    winner: "Wilhelm Steinitz",
    loser: "Augustus Mongredien",
    when: "London, 1863",
    before: "The h-file is open, and your rook owns it. Black's king has two knights and a bishop around it.",
    after: "Steinitz gave up a knight and a rook on h7, then brought the other rook to h1. In the end the black queen had to go.",
    moves: "e4 g6 d4 Bg7 c3 b6 Be3 Bb7 Nd2 d6 Ngf3 e5 dxe5 dxe5 Bc4 Ne7 Qe2 O-O h4 Nd7 h5 Nf6 hxg6 Nxg6 O-O-O c5 Ng5 a6 Nxh7 Nxh7 Rxh7 Kxh7 Qh5+ Kg8 Rh1 Re8 Qxg6 Qf6 Bxf7+ Qxf7 Rh8+ Kxh8 Qxf7",
    from: 28,
    edge: 100,
  },
  {
    id: "centerFile",
    title: "Attack in the open",
    winner: "Paul Morphy",
    loser: "Alexander Meek",
    when: "Mobile, 1855",
    before: "You're a pawn up, and White's king never got to castle. White's queen on d3 is guarding a lot of squares by herself.",
    after: "Morphy put his rook on e3, right next to the king, and chased the queen around. White gave up before losing everything.",
    moves: "e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5 Ng5 Nh6 Nxf7 Nxf7 Bxf7+ Kxf7 Qh5+ g6 Qxc5 d6 Qb5 Re8 Qb3+ d5 f3 Na5 Qd3 dxe4 fxe4 Qh4+ g3 Rxe4+ Kf2 Qe7 Nd2 Re3 Qb5 c6 Qf1 Bh3 Qd1 Rf8 Nf3 Ke8",
    from: 33,
    edge: 100,
  },
  {
    id: "greekGift",
    title: "One quiet move too many",
    winner: "Paul Morphy",
    loser: "Adolf Anderssen",
    when: "Paris, 1858",
    before: "The queens are gone, and it looks like a calm ending. Look at how many of your pieces point at the black king.",
    after: "Morphy gave up the bishop on h7, then took on f7 with the rook. Black's king was stuck in the corner, and the extra pawns decided the game.",
    moves: "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 e5 dxe5 Qxe5+ Be2 Bb4 Nf3 Bxc3+ bxc3 Qxc3+ Bd2 Qc5 Rb1 Nc6 O-O Nf6 Bf4 O-O Bxc7 Nd4 Qxd4 Qxc7 Bd3 Bg4 Ng5 Rfd8 Qb4 Bc8 Rfe1 a5 Qe7 Qxe7 Rxe7 Nd5 Bxh7+ Kh8 Rxf7 Nc3 Re1 Nxa2 Rf4 Ra6 Bd3",
    from: 40,
    edge: 80,
  },
  {
    id: "rookLift",
    title: "Rooks on the g-file",
    winner: "Adolf Anderssen",
    loser: "Johannes Zukertort",
    when: "Barmen, 1869",
    before: "You're a pawn down, but your pieces all look at the same corner. Your rook on g3 has just the friend it needs.",
    after: "Anderssen doubled his rooks, tore the pawns open, and gave up his queen on h7. It was mate in five.",
    moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O Bb6 cxd4 d6 d5 Na5 Bb2 Ne7 Bd3 O-O Nc3 Ng6 Ne2 c5 Qd2 f6 Kh1 Bc7 Rac1 Rb8 Ng3 b5 Nf5 b4 Rg1 Bb6 g4 Ne5 Bxe5 dxe5 Rg3 Rf7 g5 Bxf5 exf5 Qxd5 gxf6 Rd8 Rcg1 Kh8 fxg7+ Kg8 Qh6 Qd6 Qxh7+ Kxh7 f6+ Kg8 Bh7+ Kxh7 Rh3+ Kg8 Rh8#",
    from: 50,
    edge: 70,
  },
  {
    id: "kingHunt",
    title: "Bring the king out",
    winner: "Paul Morphy",
    loser: "Adolf Anderssen",
    when: "Paris, 1858",
    before: "Two of the best players in the world, in a match. Both sides have pieces hanging everywhere, but only one king has walked out to g6.",
    after: "Morphy checked on h5, and the king had to take the knight on f6. He calmly took back a pawn on e3, and Anderssen gave up soon after.",
    moves: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 e6 Nb5 d6 Bf4 e5 Be3 f5 N1c3 f4 Nd5 fxe3 Nbc7+ Kf7 Qf3+ Nf6 Bc4 Nd4 Nxf6+ d5 Bxd5+ Kg6 Qh5+ Kxf6 fxe3 Nxc2+ Ke2",
    from: 28,
    edge: 60,
  },
  {
    id: "title",
    title: "The first world title",
    winner: "Wilhelm Steinitz",
    loser: "Johannes Zukertort",
    when: "New Orleans, 1886",
    before: "Game 20, the last one of the first official World Championship. Steinitz walked his own king across the board in the opening, and now it's Black who is in trouble.",
    after: "Steinitz put the knight on e4, and Zukertort missed the threat. Two captures on h6 and a knight fork won the queen, the game and the title.",
    moves: "e4 e5 Nc3 Nc6 f4 exf4 d4 d5 exd5 Qh4+ Ke2 Qe7+ Kf2 Qh4+ g3 fxg3+ Kg2 Nxd4 hxg3 Qg4 Qe1+ Be7 Bd3 Nf5 Nf3 Bd7 Bf4 f6 Ne4 Ngh6 Bxh6 Nxh6 Rxh6 gxh6 Nxf6+ Kf7 Nxg4",
    from: 28,
    edge: 60,
  },
  {
    id: "immortal",
    title: "The Immortal Game",
    winner: "Adolf Anderssen",
    loser: "Lionel Kieseritzky",
    when: "London, 1851",
    before: "A casual game that became the most famous of its century. Black's queen has come all the way to b2 to eat pawns, and Black's other pieces are at home.",
    after: "Anderssen let Black take both his rooks, and then he gave up his queen. He mated with a bishop and two knights. Computers say there were safer ways to win, so you don't have to be that brave.",
    moves: "e4 e5 f4 exf4 Bc4 Qh4+ Kf1 b5 Bxb5 Nf6 Nf3 Qh6 d3 Nh5 Nh4 Qg5 Nf5 c6 g4 Nf6 Rg1 cxb5 h4 Qg6 h5 Qg5 Qf3 Ng8 Bxf4 Qf6 Nc3 Bc5 Nd5 Qxb2 Bd6 Bxg1 e5 Qxa1+ Ke2 Na6 Nxg7+ Kd8 Qf6+ Nxf6 Be7#",
    from: 34,
    edge: 60,
  },
  {
    id: "hRook",
    title: "The brilliancy prize",
    winner: "Wilhelm Steinitz",
    loser: "Augustus Mongredien",
    when: "London, 1862",
    before: "This game won the prize for the most beautiful of the tournament. Your rook on h3 is staring at the black king. Is that enough?",
    after: "Steinitz gave up the rook on h7. The queen came in with check after check, and the black king ran to d8 before it was mated.",
    moves: "e4 d5 exd5 Qxd5 Nc3 Qd8 d4 e6 Nf3 Nf6 Bd3 Be7 O-O O-O Be3 b6 Ne5 Bb7 f4 Nbd7 Qe2 Nd5 Nxd5 exd5 Rf3 f5 Rh3 g6 g4 fxg4 Rxh7 Nxe5 fxe5 Kxh7 Qxg4 Rg8 Qh5+ Kg7 Qh6+ Kf7 Qh7+ Ke6 Qh3+ Kf7 Rf1+ Ke8 Qe6 Rg7 Bg5 Qd7 Bxg6+ Rxg6 Qxg6+ Kd8 Rf8+ Qe8 Qxe8#",
    from: 30,
    edge: 50,
  },
  {
    id: "queenGift",
    title: "A queen for an open king",
    winner: "Paul Morphy",
    loser: "Louis Paulsen",
    when: "New York, 1857",
    before: "This was the final of the first American Chess Congress. White's queen wandered off to a6, and White's queenside pieces are still at home.",
    after: "Morphy gave up his queen for a bishop, just to open the g-file. His rooks and bishops hunted the king and won it all back, with interest.",
    moves: "e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bc5 O-O O-O Nxe5 Re8 Nxc6 dxc6 Bc4 b5 Be2 Nxe4 Nxe4 Rxe4 Bf3 Re6 c3 Qd3 b4 Bb6 a4 bxa4 Qxa4 Bd7 Ra2 Rae8 Qa6 Qxf3 gxf3 Rg6+ Kh1 Bh3 Rd1 Bg2+ Kg1 Bxf3+ Kf1 Bg2+ Kg1 Bh3+ Kh1 Bxf2 Qf1 Bxf1 Rxf1 Re2 Ra1 Rh6 d4 Be3",
    from: 33,
    edge: 30,
  },
  {
    id: "endgame",
    title: "A small edge",
    winner: "Paul Morphy",
    loser: "Daniel Harrwitz",
    when: "Paris, 1858",
    before: "No fireworks here. You have a slightly better ending: the bishop is freer than the knight, and White's pawns are weak. Winning this one takes patience.",
    after: "Morphy pushed his b-pawn, won the pawn on a3, and ran with his c-pawn. He needed 27 more moves to win.",
    moves: "d4 f5 c4 e6 Nc3 Nf6 Bg5 Bb4 Qb3 c5 d5 e5 e3 O-O Bd3 d6 Ne2 h6 Bxf6 Qxf6 a3 Bxc3+ Qxc3 Nd7 O-O Qg6 b4 b6 f3 h5 Bc2 Bb7 Ba4 Qf7 Bxd7 Qxd7 bxc5 bxc5 f4 e4 Rab1 Ba6 Rfc1 Qa4 Ng3 h4 Nf1 Rab8 Nd2 Rb6 Rxb6 axb6 Qb3 Qxb3 Nxb3 b5 cxb5 Bxb5 Na5 Ra8 Nb7 Ra6 Rc3 Kf8 Nd8 Bd7 Rb3 Ke7 Rb8 c4 Kf2 c3 Ke2 Rxa3 Nc6+ Bxc6 dxc6 c2 Kd2 Rc3 Kc1 Rxc6 Rb3 Kf6 Ra3 g5 g3 hxg3 hxg3 gxf4 gxf4 Kg6 Ra5 Rc5 Ra6 Rc3 Rxd6+ Kh5 Rd2 Kg4 Rg2+ Kf3 Rg5 Rc5 Rh5 Kxe3 Rh4 Kf3",
    from: 55,
    edge: 10,
  },
  {
    id: "evergreen",
    title: "The Evergreen Game",
    winner: "Adolf Anderssen",
    loser: "Jean Dufresne",
    when: "Berlin, 1852",
    before: "Black is about to checkmate you on g2. You have the move, so whatever you do has to come with a check, or something even bigger.",
    after: "Anderssen gave up a rook and then his queen, both with check. Black's king was dragged out and mated by two bishops and a pawn.",
    moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O d3 Qb3 Qf6 e5 Qg6 Re1 Nge7 Ba3 b5 Qxb5 Rb8 Qa4 Bb6 Nbd2 Bb7 Ne4 Qf5 Bxd3 Qh5 Nf6+ gxf6 exf6 Rg8 Rad1 Qxf3 Rxe7+ Nxe7 Qxd7+ Kxd7 Bf5+ Ke8 Bd7+ Kf8 Bxe7#",
    from: 38,
    edge: -270,
  },
] as const satisfies readonly FamousPosition[];

export type FamousId = (typeof FAMOUS)[number]["id"];

/** A partida de verdade, do ponto em que a pessoa assume. Os lances antes dele viram só a posição. */
export function realGameOf({ moves, from }: Pick<FamousPosition, "moves" | "from">): { start: string; rest: Game } {
  const all = moves.split(" ");
  const play = (game: Game, list: readonly string[]) => list.reduce((played, move) => playNotation(played, move)!, game);
  const start = play(createGame(), all.slice(0, from)).fen;
  return { start, rest: play(createGame(start), all.slice(from)) };
}

export function playerOf(start: string): Color {
  return turnOf(createGame(start));
}

/** De cada dez partidas entre os nossos adversários, quantas quem assume vence. */
export function winsInTen({ edge }: Pick<FamousPosition, "edge">) {
  return Math.round(10 / (1 + 10 ** (-edge / 400)));
}

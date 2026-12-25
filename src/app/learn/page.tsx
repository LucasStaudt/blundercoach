import type { Metadata } from "next";
import Link from "next/link";
import { BoardPreview } from "@/components/board/BoardPreview";
import { PieceIcon, type PieceCode } from "@/components/board/PieceIcon";
import { Panel } from "@/components/ui/Panel";

export const metadata: Metadata = {
  title: "How to play chess",
  description: "How each chess piece moves, how to win, and the three special moves, in five minutes.",
};

const GOLD = "var(--color-gold)";
const SUN = "var(--color-sun)";

/** As setas de uma peça até estas casas. */
const from = (square: string, targets: string, color = GOLD) =>
  targets.split(" ").map((to) => ({ from: square, to, color }));

const PIECES: { piece: PieceCode; name: string; text: string; position: string; arrows?: ReturnType<typeof from>; marks?: string[] }[] = [
  {
    piece: "p",
    name: "Pawn",
    text: "Walks one square forward, or two from where it starts. It captures one square diagonally. It never goes back.",
    position: "8/8/8/8/8/3p4/4P3/8",
    arrows: [...from("e2", "e4"), ...from("e2", "d3", SUN)],
  },
  {
    piece: "n",
    name: "Knight",
    text: "Jumps in an L: two squares one way and one to the side. It's the only piece that can jump over others.",
    position: "8/8/8/8/3N4/8/8/8",
    arrows: from("d4", "b3 b5 c6 e6 f5 f3 e2 c2"),
  },
  {
    piece: "b",
    name: "Bishop",
    text: "Slides along diagonals, as far as it likes. It stays on the same square color for the whole game.",
    position: "8/8/8/8/3B4/8/8/8",
    arrows: from("d4", "h8 a7 g1 a1"),
  },
  {
    piece: "r",
    name: "Rook",
    text: "Slides in straight lines: up, down and sideways.",
    position: "8/8/8/8/3R4/8/8/8",
    arrows: from("d4", "d8 d1 a4 h4"),
  },
  {
    piece: "q",
    name: "Queen",
    text: "Moves like a rook and a bishop together. She is your strongest piece, so don't send her out alone.",
    position: "8/8/8/8/3Q4/8/8/8",
    arrows: from("d4", "d8 d1 a4 h4 h8 a7 g1 a1"),
  },
  {
    piece: "k",
    name: "King",
    text: "Moves one square in any direction. He can never step onto a square that is under attack.",
    position: "8/8/8/8/3K4/8/8/8",
    marks: ["c3", "c4", "c5", "d5", "e5", "e4", "e3", "d3"],
  },
];

const RULES: { name: string; text: string }[] = [
  {
    name: "Check",
    text: "Your king is under attack. You have to fix it right away: move him, block the attack, or capture the attacker.",
  },
  { name: "Checkmate", text: "The king is under attack and nothing can save him. The game ends and the attacker wins." },
  {
    name: "Draw",
    text: "Nobody wins. It happens when a player has no legal move but isn't in check (stalemate), when the same position comes up three times, or when there aren't enough pieces left to checkmate.",
  },
  {
    name: "Promotion",
    text: "A pawn that reaches the far end of the board turns into another piece. Almost everyone picks a queen.",
  },
  {
    name: "Castling",
    text: "Once per game, the king moves two squares toward a rook and the rook jumps to his other side. Neither of them can have moved before, the squares between them must be empty, and the king can't be in check or pass through one.",
  },
  {
    name: "En passant",
    text: "When a pawn moves two squares and lands right beside an enemy pawn, that pawn can capture it as if it had moved only one. Only on the very next move.",
  },
];

/** As regras, para quem nunca jogou. */
export default function LearnPage() {
  return (
    <Panel className="p-5 sm:p-8">
      <h1 className="font-display text-3xl">How to play chess</h1>
      <p className="mt-3 max-w-[60ch]">
        Two players take turns, and White goes first. You win by trapping the other king. To capture a piece, move
        onto its square.
      </p>
      <h2 className="mt-8 font-display text-2xl">How the pieces move</h2>
      <ul className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {PIECES.map(({ piece, name, text, ...board }) => (
          <li key={name}>
            <BoardPreview {...board} label={`Diagram: how the ${name.toLowerCase()} moves`} />
            <h3 className="mt-2 flex items-center gap-2 font-display text-xl">
              <PieceIcon piece={piece} className="size-8 shrink-0" />
              {name}
            </h3>
            <p className="mt-1">{text}</p>
          </li>
        ))}
      </ul>
      <h2 className="mt-10 font-display text-2xl">Winning, drawing and special moves</h2>
      <dl className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {RULES.map(({ name, text }) => (
          <div key={name}>
            <dt className="font-bold">{name}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-10 font-display text-2xl">Try it now</h2>
      <p className="mt-2 max-w-[60ch]">
        In both games, choose a piece and the board shows every square it can go to.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link
          href="/road-to-gm/duel/kid"
          className="flex min-h-14 items-center border-4 border-ink bg-sun px-5 font-display text-xl hover:bg-gold"
        >
          Start with a pawn race
        </Link>
        <Link href="/play" className="flex min-h-14 items-center border-2 border-ink px-5 font-bold hover:bg-board-light">
          Play a full game
        </Link>
      </div>
    </Panel>
  );
}

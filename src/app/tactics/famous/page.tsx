import type { Metadata } from "next";
import Link from "next/link";
import { FamousList } from "@/components/tactics/FamousList";
import { FAMOUS, playerOf, realGameOf } from "@/core/tactics/famous";

export const metadata: Metadata = {
  title: "Famous positions",
  description: "Take over a winning position from a legendary chess game. Would you win?",
};

const CARDS = FAMOUS.map((position) => {
  const { id, title, winner, loser, when } = position;
  const { start } = realGameOf(position);
  return { id, title, winner, loser, when, position: start.split(" ")[0], side: playerOf(start) };
});

export default function FamousPage() {
  return (
    <>
      <Link href="/tactics" className="font-bold text-paper underline">
        Back to Tactics
      </Link>
      <h1 className="mt-1 font-display text-3xl text-paper sm:text-4xl">Famous positions: would you win?</h1>
      <p className="mt-2 max-w-[60ch] text-paper">
        Each one comes from a real game played before 1900. You take the side that won. The computer may defend in
        another way, so you&apos;ll have to finish it yourself.
      </p>
      <FamousList cards={CARDS} />
    </>
  );
}

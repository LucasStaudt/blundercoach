"use client";

import Link from "next/link";
import { useProgress } from "@/components/play/useProgress";
import { useNotebook } from "./notebookStore";
import { challengeNow } from "./TodayRoom";

/** Quantas posições do desafio de hoje ainda faltam. */
export function useChallengeLeft() {
  const progress = useProgress();
  const notebook = useNotebook();
  if (!progress || !notebook) return null;
  const challenge = challengeNow(progress, notebook);
  return challenge && { left: challenge.slips.filter(({ right }) => right === null).length, of: challenge.slips.length };
}

/** O convite para o desafio do dia, na página do treinador. */
export function TodayCard() {
  const challenge = useChallengeLeft();
  return (
    <section>
      <h2 className="font-display text-xl">Today&apos;s challenge</h2>
      <p className="mt-1">
        {!challenge
          ? "Positions from your own mistakes, a few each day. They show up once you've played."
          : challenge.left === 0
            ? "Done for today. More tomorrow."
            : `${challenge.left} ${challenge.left === 1 ? "position" : "positions"} from your own mistakes. Can you do better now?`}
      </p>
      <Link
        href="/coach/today"
        className={`mt-3 flex min-h-12 items-center justify-center border-2 border-ink px-4 font-bold ${
          challenge?.left ? "bg-gold hover:bg-paper" : "hover:bg-board-light"
        }`}
      >
        {challenge?.left ? "Take today's challenge" : "See the challenge"}
      </Link>
    </section>
  );
}

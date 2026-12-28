"use client";

import type { ReactNode } from "react";
import { isProvisional, type Rating } from "@/core/progress/glicko";
import { marksFor } from "@/core/progress/marks";
import { chooseStart, STARTING_POINTS, type Progress } from "@/core/progress/progress";
import { signed } from "./gameText";
import { Marks } from "./Marks";
import { updateProgress } from "./useProgress";

/** A pergunta de onde a pessoa deve começar. A resposta vale para todos os modos. */
export function StartingPoint({ children }: { children: ReactNode }) {
  return (
    <div className="mt-3 border-2 border-ink bg-board-light p-3">
      <h2 className="font-bold">How well do you play?</h2>
      <p className="text-base leading-snug">{children}</p>
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        {STARTING_POINTS.map(({ value, name }) => (
          <button
            key={value}
            type="button"
            onClick={() => updateProgress((current) => chooseStart(current, value))}
            className="flex min-h-11 flex-col justify-between border-2 border-ink bg-paper px-2 py-1 text-left text-base leading-tight font-bold hover:bg-gold"
          >
            {name}
            <span className="font-medium">{value}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** O rating de quem joga ou, na primeira vez, a pergunta de onde ele deve começar. */
export function PlayerRating({ progress }: { progress: Progress }) {
  const { rating, games } = progress;
  if (!rating) {
    return (
      <StartingPoint>
        This sets your starting rating. You can also skip it and play without one.
      </StartingPoint>
    );
  }
  return (
    <RatingBox title="Your rating" rating={rating} canChange={games.length === 0}>
      {games.length === 0 ? (
        <button
          type="button"
          onClick={() => updateProgress((current) => ({ ...current, rating: null }))}
          className="-my-1 min-h-8 font-bold underline"
        >
          Change
        </button>
      ) : (
        `${games.length} rated ${games.length === 1 ? "game" : "games"}`
      )}
    </RatingBox>
  );
}

interface RatingBoxProps {
  title: string;
  rating: Rating;
  /** Ainda dá para refazer a escolha, então o convite vem no lugar do aviso de rating novo. */
  canChange?: boolean;
  children: ReactNode;
}

export function RatingBox({ title, rating, canChange = false, children }: RatingBoxProps) {
  return (
    <div className="mt-3 flex items-center justify-between gap-3 border-2 border-ink bg-board-light px-3 py-2">
      <div>
        <h2 className="font-bold">{title}</h2>
        <div className="text-base">{isProvisional(rating) && !canChange ? "Still settling" : children}</div>
      </div>
      <strong className="font-display text-3xl font-normal">{Math.round(rating.value)}</strong>
    </div>
  );
}

/** O que a partida mudou. `mistakes` fica em null enquanto a revisão não termina. */
export interface GameReport {
  /** Null quando a partida não valeu rating. */
  rating: { before: number; after: number } | null;
  helped: boolean;
  /** Só no Play: a revisão dos lances, que dá os peões de uma vitória. */
  review?: { won: boolean; mistakes: number | null; failed: boolean };
}

/** O que mudou no rating, em pontos inteiros. Null quando a partida não valeu. */
export function ratingChange(before: Rating | null, after: Rating | null, helped: boolean): GameReport["rating"] {
  return before && after && !helped ? { before: Math.round(before.value), after: Math.round(after.value) } : null;
}

export function ReportCard({ report, title = "Your rating" }: { report: GameReport; title?: string }) {
  const { rating, helped, review } = report;
  const change = rating ? rating.after - rating.before : 0;
  return (
    <div aria-live="polite" className="mt-3 border-2 border-ink p-3">
      {rating ? (
      <p className="flex items-baseline justify-between gap-3">
        <strong>{title}</strong>
        <span>
          <strong className="font-display text-2xl font-normal">{rating.after}</strong>{" "}
          <span className="text-base">({signed(change)})</span>
        </span>
      </p>
      ) : (
        <p>{helped ? "You used help, so this game was not rated." : "This game was not rated."}</p>
      )}
      {review?.won && (
        <div className="mt-3 flex items-center gap-3">
          <Marks count={review.mistakes === null ? 1 : marksFor(review.mistakes)} large />
          <p className="text-base">{helped ? "You won with help." : describe(review.mistakes, review.failed)}</p>
        </div>
      )}
    </div>
  );
}

function describe(mistakes: number | null, failed: boolean) {
  if (failed) return "You won. We could not check your moves this time.";
  if (mistakes === null) return "Checking your moves…";
  if (mistakes === 0) return "You won with no serious mistakes.";
  return `You won with ${mistakes} serious ${mistakes === 1 ? "mistake" : "mistakes"}.`;
}

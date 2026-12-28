"use client";

import Link from "next/link";
import { useState } from "react";
import { ActionButton } from "@/components/board/MatchPanel";
import { ratingChange, RatingBox, StartingPoint } from "@/components/play/PlayerRating";
import { readProgress, updateProgress, useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { FAMOUS } from "@/core/tactics/famous";
import { pickPuzzle } from "@/core/tactics/pick";
import { type Call, type Puzzle } from "@/core/tactics/puzzle";
import { recordAttempt, tacticsRating } from "@/core/tactics/record";
import { GhostIcon, RealIcon } from "./CallIcons";
import { currentPuzzle } from "./currentPuzzle";
import { EyesCard } from "./EyesCard";
import { PuzzleBoard } from "./PuzzleBoard";

import { loadPuzzles } from "./puzzleBank";

interface Round {
  puzzles: readonly Puzzle[];
  current: Puzzle;
  asked: number;
  right: number;
  /** Quanto o rating mudou na última resposta, ou null sem mudança. */
  change: { before: number; after: number } | null;
}

/** O modo de táticas: às vezes há um golpe, às vezes é só um fantasma. */
export function TacticsRoom() {
  const progress = useProgress();
  const [round, setRound] = useState<Round | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "failed">("idle");
  const tactics = progress?.tactics;
  const rating = tactics && tacticsRating(tactics, progress.rating);

  function draw(puzzles: readonly Puzzle[]) {
    const { tactics, rating } = readProgress();
    const seen = new Set(tactics.attempts.map(({ id }) => id));
    const saved = currentPuzzle.read();
    const current =
      puzzles.find(({ id }) => id === saved && !seen.has(id)) ??
      pickPuzzle(puzzles, seen, tacticsRating(tactics, rating)!.value);
    currentPuzzle.save(current.id);
    return current;
  }

  async function start() {
    setStatus("loading");
    try {
      const puzzles = await loadPuzzles();
      setRound({ puzzles, current: draw(puzzles), asked: 0, right: 0, change: null });
      setStatus("idle");
      window.scrollTo({ top: 0 });
    } catch {
      setStatus("failed");
    }
  }

  function answer(call: Call, right: boolean, helped: boolean) {
    if (!round) return;
    const { tactics, rating } = readProgress();
    const before = tacticsRating(tactics, rating);
    updateProgress((current) => ({
      ...current,
      tactics: recordAttempt(current.tactics, current.rating, { puzzle: round.current, call, right, helped, at: Date.now() }),
    }));
    currentPuzzle.save(null);
    const after = readProgress().tactics.rating;
    setRound({
      ...round,
      asked: round.asked + 1,
      right: round.right + (right && !helped ? 1 : 0),
      change: ratingChange(before, after, helped),
    });
  }

  function next() {
    if (!round) return;
    setRound({ ...round, current: draw(round.puzzles), change: null });
    window.scrollTo({ top: 0 });
  }

  if (round) {
    return (
      <PuzzleBoard
        key={round.current.id}
        puzzle={round.current}
        change={round.change}
        score={round.asked > 0 ? `${round.right} of ${round.asked} right this time` : "Look before you call it"}
        onAnswer={answer}
        onNext={next}
        onLeave={() => setRound(null)}
      />
    );
  }

  const won = tactics?.famous.filter(({ best }) => best !== "none").length ?? 0;
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-8">
      <Panel className="p-5">
        <h1 className="font-display text-3xl">Tactics: real or ghost?</h1>
        <p className="mt-2">
          In a real game, nobody tells you when there&apos;s a winning move. So here we don&apos;t either. Look at the
          position and make the call:
        </p>
        <ul className="mt-3 grid gap-2">
          <li className="flex items-center gap-3 border-2 border-ink p-2">
            <RealIcon className="size-16 shrink-0" />
            <p className="leading-snug">
              <strong className="block">It&apos;s real</strong>
              There&apos;s a move that wins something. Find it and play it.
            </p>
          </li>
          <li className="flex items-center gap-3 border-2 border-ink p-2">
            <GhostIcon className="size-16 shrink-0" />
            <p className="leading-snug">
              <strong className="block">It&apos;s a ghost</strong>
              Something looks tempting, but it doesn&apos;t work. Play a safe move instead.
            </p>
          </li>
        </ul>
        <p className="mt-3">
          Some ghosts fooled real players. Others are practice variations. You need the right call and a good move.
        </p>
        {progress && !rating && (
          <StartingPoint>Pick one, and we&apos;ll find positions your size. The rating adjusts as you play.</StartingPoint>
        )}
        {tactics?.rating && (
          <RatingBox title="Your tactics rating" rating={tactics.rating}>
            {tactics.attempts.length} {tactics.attempts.length === 1 ? "position" : "positions"}
          </RatingBox>
        )}
        <p role="alert" className="mt-3 font-bold empty:hidden">
          {status === "failed" && "We couldn't load the positions. Check your connection and try again."}
        </p>
        <ActionButton onClick={() => void start()} disabled={!rating || status === "loading"} main>
          {status === "loading" ? "Loading…" : tactics?.attempts.length ? "Keep going" : "Start"}
        </ActionButton>
      </Panel>
      <div className="grid gap-6 lg:gap-8">
        <Panel className="p-5">
          <h2 className="font-display text-2xl">Short challenges</h2>
          <Link className="mt-3 block font-bold underline" href="/tactics/daily">Daily Five · Share your score</Link>
          <Link className="mt-3 block font-bold underline" href="/tactics/twins">Spot the difference · Twin positions</Link>
        </Panel>
        <Panel className="p-5">
          <h2 className="font-display text-2xl">Famous positions: would you win?</h2>
          <p className="mt-2">
            Take over a winning position from a legendary game, and finish it yourself against the computer. Then see how
            it really ended.
          </p>
          {won > 0 && (
            <p className="mt-2 font-bold">
              You&apos;ve won {won} of {FAMOUS.length}.
            </p>
          )}
          <Link
            href="/tactics/famous"
            className="mt-4 flex min-h-12 items-center justify-center border-2 border-ink px-4 font-bold hover:bg-board-light"
          >
            Choose a position
          </Link>
        </Panel>
        {tactics && <EyesCard tactics={tactics} />}
      </div>
    </div>
  );
}

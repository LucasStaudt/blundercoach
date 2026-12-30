"use client";

import Link from "next/link";
import { HABIT_NAMES, SKILL_NAMES, THOUGHT_NAMES } from "@/core/coach/voices";
import { weakSpots } from "@/core/coach/focus";
import { gamesInView } from "@/core/coach/habits";
import { usualThought } from "@/core/coach/notebook";
import type { CoachProgress } from "@/core/coach/habits";
import { useNotebook } from "./notebookStore";
import { useCoach } from "./useCoach";

const SHOWN = 3;

/** O que o treinador já aprendeu sobre a pessoa, e o quanto ele tem certeza. */
export function WhatIKnow({ coach: memory }: { coach: CoachProgress }) {
  const coach = useCoach();
  const notebook = useNotebook();
  if (!notebook) return null;
  const games = gamesInView(memory);
  const spots = weakSpots(memory, notebook.trials).slice(0, SHOWN);
  const quiet = memory.games.slice(-games).filter(({ mistakes }) => mistakes.some(({ kind }) => kind === "worse-position")).length;
  const thought = usualThought(notebook);
  const fixed = notebook.slips.filter(({ streak }) => streak >= 2).length;
  const sure = spots.some((spot) => spot.sure);
  return (
    <section className="mt-4 rounded-xl bg-slate-50 p-4">
      <h2 className="font-display text-xl">What {coach.name} knows about you</h2>
      <p className="mt-1">{intro(coach.name, games, sure)}</p>
      {spots.length > 0 && (
        <ol className="mt-3 grid gap-2 md:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]">
          {spots.map(({ kind, games: found, of, tried, passed, sure }) => (
            <li key={kind} className="rounded-lg bg-white px-3 py-2 leading-tight">
              <strong className="block">
                {HABIT_NAMES[kind].name}
                {!sure && <span className="font-medium"> (just a guess for now)</span>}
              </strong>
              <span className="block text-base">
                In {found} of your last {of} {of === 1 ? "game" : "games"}.
                {tried > 0 &&
                  (tried === 1
                    ? ` ${coach.name} tested this once, and you ${passed ? "passed" : "didn't pass"}.`
                    : ` ${coach.name} tested this ${tried} times, and you passed ${passed}.`)}
              </span>
              <span className="mt-1 block text-base">{HABIT_NAMES[kind].advice}</span>
            </li>
          ))}
        </ol>
      )}
      {spots.length === 0 && games > 0 && (
        <p className="mt-2">
          {quiet > 0
            ? `No pattern in how you lose pieces. Your slips are quiet moves, in ${quiet} of your last ${games} games. ${HABIT_NAMES["worse-position"].advice}`
            : "No big mistakes in the games so far."}
        </p>
      )}
      {(thought || fixed > 0) && (
        <ul className="mt-3 grid gap-1 text-base">
          {thought && (
            <li>
              When {coach.name} stopped you, most often {THOUGHT_NAMES[thought.thought].told} ({thought.times} of{" "}
              {thought.of} times).
            </li>
          )}
          {fixed > 0 && (
            <li>
              You&apos;ve fixed {fixed} of your old mistakes at least twice in a row.
            </li>
          )}
        </ul>
      )}
      {spots[0] && (
        <Link href="/coach/game" className="text-link mt-2">
          Practice {SKILL_NAMES[spots[0].kind].toLowerCase()} in a game
        </Link>
      )}
    </section>
  );
}

function intro(name: string, games: number, sure: boolean) {
  if (games === 0) return `Nothing yet. ${name} learns from every game you play here without help, and from the ones you bring.`;
  const seen = `From your last ${games === 1 ? "game" : `${games} games`}.`;
  return sure ? seen : `${seen} ${name} needs to see a few more to be sure.`;
}

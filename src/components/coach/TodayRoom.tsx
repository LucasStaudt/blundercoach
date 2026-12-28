"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readProgress, updateProgress, useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { weakSpots } from "@/core/coach/focus";
import { recordAnswer } from "@/core/coach/habits";
import { answerChallenge, todaysChallenge, type Challenge, type Notebook, type Slip } from "@/core/coach/notebook";
import type { Coach } from "@/core/coach/voices";
import type { Progress } from "@/core/progress/progress";
import { Lesson } from "./Lesson";
import { readNotebook, updateNotebook, useNotebook } from "./notebookStore";
import { useCoach } from "./useCoach";

/** O desafio que vale agora, do que a pessoa tem no caderno. */
export function challengeNow(progress: Progress, notebook: Notebook): Challenge | null {
  const [focus] = weakSpots(progress.coach, notebook.trials);
  return todaysChallenge(notebook, focus?.kind ?? null, new Date());
}

/** O desafio do dia: até três posições em que a própria pessoa errou, sem dizer qual foi o erro. */
export function TodayRoom() {
  const coach = useCoach();
  const progress = useProgress();
  const notebook = useNotebook();
  /** Fica fixo durante a visita: só a resposta muda. */
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [index, setIndex] = useState<number | null>(null);

  // Quem volta depois da meia-noite, sem recarregar, encontra o desafio novo.
  useEffect(() => {
    const timer = setTimeout(() => {
      setChallenge(challengeNow(readProgress(), readNotebook()));
      setIndex(null);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  if (!progress || !notebook) return null;

  function answer(slip: Slip, solved: boolean, helped: boolean) {
    if (!challenge) return;
    const now = new Date();
    updateNotebook((current) => answerChallenge(current, challenge, slip.id, solved, now));
    updateProgress((current) => ({
      ...current,
      coach: recordAnswer(current.coach, slip.game, slip.mistake, solved, current.rating?.value ?? null, now.getTime(), helped),
    }));
    const next = { ...challenge, slips: challenge.slips.map((one) => (one.id === slip.id ? { ...one, right: solved } : one)) };
    setChallenge(next);
    setIndex(firstOpen(next));
    window.scrollTo({ top: 0 });
  }

  const slip = index === null ? undefined : notebook.slips.find(({ id }) => id === challenge?.slips[index].id);
  if (challenge && slip && index !== null) {
    const record = progress.coach.games
      .find(({ id }) => id === slip.game)
      ?.mistakes.find(({ ply }) => ply === slip.mistake.ply);
    return (
      <Lesson
        key={slip.id}
        mistake={slip.mistake}
        coach={coach}
        player={slip.mistake.fen.split(" ")[1] === "w" ? "white" : "black"}
        title={`Today's challenge, ${index + 1} of ${challenge.slips.length}`}
        isLast={challenge.slips.filter(({ right }) => right === null).length === 1}
        rated={record?.solved === null && Boolean(progress.coach.rating ?? progress.rating)}
        challenge
        onDone={(solved, helped) => answer(slip, solved, helped)}
      />
    );
  }

  const open = challenge ? challenge.slips.filter(({ right }) => right === null).length : 0;
  return (
    <div className="mx-auto max-w-2xl">
      <Panel className="p-5">
        <Link href="/coach" className="text-base font-bold underline">
          Back to Coach
        </Link>
        <h1 className="mt-1 font-display text-3xl">Today&apos;s challenge</h1>
        {!challenge ? (
          <Empty coach={coach} waiting={notebook.slips.length > 0} />
        ) : open > 0 ? (
          <>
            <p className="mt-2">
              {challenge.slips.length === 1
                ? "One position from your own games. Something went wrong there."
                : `${challenge.slips.length} positions from your own games. Something went wrong in each one.`}{" "}
              What would you play now?
            </p>
            <button
              type="button"
              onClick={() => {
                setIndex(firstOpen(challenge));
                window.scrollTo({ top: 0 });
              }}
              className="mt-4 min-h-14 w-full border-4 border-ink bg-sun px-4 font-display text-xl hover:bg-gold"
            >
              {open === challenge.slips.length ? "Start" : "Continue"}
            </button>
          </>
        ) : (
          <Done challenge={challenge} coach={coach} total={notebook.challenges} />
        )}
      </Panel>
    </div>
  );
}

function firstOpen({ slips }: Challenge) {
  const index = slips.findIndex(({ right }) => right === null);
  return index < 0 ? null : index;
}

function Done({ challenge, coach, total }: { challenge: Challenge; coach: Coach; total: number }) {
  const right = challenge.slips.filter((slip) => slip.right).length;
  const all = challenge.slips.length;
  return (
    <>
      <div className="mt-3 border-2 border-ink bg-board-light p-3">
        <strong className="block">{coach.name}</strong>
        <p>
          You got {right} of {all} on your first try.{" "}
          {right === all
            ? "I'll wait longer before I show you these again."
            : right === 0
              ? "I'll bring them back tomorrow, and they'll feel more familiar."
              : "The ones you missed come back tomorrow. The others can wait."}
        </p>
      </div>
      {total > 1 && <p className="mt-3">You&apos;ve finished {total} challenges so far.</p>}
      <Next />
    </>
  );
}

function Empty({ coach, waiting }: { coach: Coach; waiting: boolean }) {
  return (
    <>
      <p className="mt-2">
        {waiting
          ? "Nothing is due today. Your positions come back once you've had time to forget the answers."
          : `This is made from your own mistakes, and ${coach.name} hasn't seen any yet. Play a game and come back.`}
      </p>
      <Next />
    </>
  );
}

function Next() {
  return (
    <Link
      href="/coach/game"
      className="mt-4 flex min-h-12 items-center justify-center border-2 border-ink px-4 font-bold hover:bg-board-light"
    >
      Play your coach
    </Link>
  );
}

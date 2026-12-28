import Link from "next/link";
import { ActionButton } from "@/components/board/MatchPanel";
import type { Outcome } from "@/core/chess/game";
import type { Stop, Training } from "@/core/coach/training";
import { tellsSomething } from "@/core/coach/training";
import { HABIT_NAMES, type Coach } from "@/core/coach/voices";

const RESULTS: Record<Outcome, string> = {
  win: "You beat your coach!",
  loss: "Your coach won this one.",
  draw: "It's a draw.",
};
const ENDS: Record<Stop["end"], string> = {
  fixed: "You took it back and found a good move.",
  helped: "You took it back and found a good move with a hint.",
  kept: "You kept your move.",
  "passed-over": "The game went on.",
};

interface TrainingReportProps {
  coach: Coach;
  training: Training;
  /** Null quando a pessoa encerrou antes do fim. */
  outcome: Outcome | null;
  onAgain: () => void;
}

/** O que ficou da partida-treino: as paradas, os testes e o que vem depois. */
export function TrainingReport({ coach, training, outcome, onAgain }: TrainingReportProps) {
  const { stops, tests } = training;
  const stopped = stops.filter(({ end }) => end !== "passed-over");
  const passed = tests.filter((test) => test.passed).length;
  return (
    <>
      <p className="mt-1 font-bold">{outcome ? RESULTS[outcome] : "We stopped before the end."}</p>
      <div className="mt-3 border-2 border-ink bg-board-light p-3">
        <strong className="block">{coach.name}</strong>
        <p>
          {!tellsSomething(training)
            ? "That was too short to learn anything about you. Let's play a longer one."
            : stops.length === 0
              ? coach.training.clean
              : coach.training.goodbye}
        </p>
      </div>
      {tests.length > 0 && (
        <p className="mt-3">
          {tests.length === 1
            ? `${coach.name} set you one trap, and you ${passed ? "saw it coming" : "fell for it"}.`
            : `${coach.name} set you ${tests.length} traps, and you saw ${passed} of them coming.`}
        </p>
      )}
      {stops.length > 0 && (
        <section className="mt-3">
          <h2 className="font-bold">{stopped.length > 0 ? "Where we stopped" : "Worth another look"}</h2>
          <ol className="mt-1 grid gap-1.5">
            {[...stopped, ...stops.filter(({ end }) => end === "passed-over")].map(({ mistake, end }) => (
              <li key={mistake.ply} className="border-2 border-ink px-3 py-1.5 text-base leading-tight">
                <strong>
                  Move {Math.floor(mistake.ply / 2) + 1}, {mistake.played.notation}: {HABIT_NAMES[mistake.fact.kind].name.toLowerCase()}
                </strong>
                <span className="block">{ENDS[end]}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
      <ActionButton onClick={onAgain} main>
        Another lesson
      </ActionButton>
      <Link
        href="/coach"
        className="mt-4 flex min-h-12 items-center justify-center border-2 border-ink px-4 text-center font-bold hover:bg-board-light"
      >
        See what {coach.name} knows about you
      </Link>
    </>
  );
}

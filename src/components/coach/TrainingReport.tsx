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
const ENDS: Record<Stop["end"], { label: string; colors: string }> = {
  fixed: { label: "Fixed", colors: "bg-emerald-50 text-emerald-800" },
  helped: { label: "Fixed with a hint", colors: "bg-mist text-lagoon" },
  kept: { label: "Kept move", colors: "bg-amber-50 text-amber-900" },
  "passed-over": { label: "Not reviewed", colors: "bg-slate-100 text-slate-700" },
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
  const moments = [...stops].sort((a, b) => a.mistake.ply - b.mistake.ply);
  const firstReview = moments.find(({ end }) => end === "kept" || end === "passed-over")
    ?? moments.find(({ end }) => end === "helped") ?? moments[0];
  const passed = tests.filter((test) => test.passed).length;
  return (
    <>
      <p className="mt-1 font-bold">{outcome ? RESULTS[outcome] : "We stopped before the end."}</p>
      <div className="note mt-3">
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
        <section className="mt-5">
          <h2 className="font-bold">Key moments</h2>
          <ol className="mt-1 divide-y divide-ink/10">
            {moments.map((moment) => {
              const { mistake, end } = moment;
              const habit = HABIT_NAMES[mistake.fact.kind];
              const { label, colors } = ENDS[end];
              return (
                <li key={mistake.ply}>
                  <details className="group" open={moment === firstReview}>
                    <summary className="flex min-h-11 list-none items-center gap-2 rounded-md py-3 text-base leading-snug hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-lagoon [&::-webkit-details-marker]:hidden">
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <strong className="tabular-nums">
                            {Math.floor(mistake.ply / 2) + 1}{mistake.ply % 2 ? "..." : "."} {mistake.played.notation}
                          </strong>
                          <span className={`rounded-md px-2 py-0.5 text-sm font-semibold ${colors}`}>{label}</span>
                        </span>
                        <span className="mt-1 block text-sm text-ink-soft">{habit.name}</span>
                      </span>
                      <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5 shrink-0 text-lagoon group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="m5 8 5 5 5-5" />
                      </svg>
                    </summary>
                    <div className="pb-3 text-base leading-relaxed">
                      <p>{coach.explain(mistake.fact)}</p>
                      <p className="mt-2 rounded-lg bg-sky-50 px-3 py-2 text-sky-950">
                        <strong className="block text-sm text-sky-800">Next time</strong>
                        {habit.advice}
                      </p>
                    </div>
                  </details>
                </li>
              );
            })}
          </ol>
        </section>
      )}
      <ActionButton onClick={onAgain} main>
        Another lesson
      </ActionButton>
      <Link
        href="/coach"
        className="action-quiet mt-4"
      >
        See what {coach.name} knows about you
      </Link>
    </>
  );
}

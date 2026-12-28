import { findHabits, GAMES_FOR_HABITS, gamesInView, type CoachProgress } from "@/core/coach/habits";
import { HABIT_NAMES } from "@/core/coach/voices";

const SHOWN = 3;

/** Os erros que a pessoa mais repete, com a contagem e um conselho para cada um. */
export function Habits({ coach }: { coach: CoachProgress }) {
  const total = gamesInView(coach);
  const habits = findHabits(coach).slice(0, SHOWN);
  const missing = GAMES_FOR_HABITS - total;
  return (
    <section className="mt-4">
      <h2 className="font-bold">What you repeat</h2>
      {missing > 0 && (
        <p className="text-base">
          {missing === 1 ? "One more game" : `${missing} more games`} and your coach can tell which mistakes keep
          coming back.
        </p>
      )}
      {missing <= 0 && habits.length === 0 && (
        <p className="text-base">No mistake showed up twice in your last {total} games.</p>
      )}
      <ol className="mt-2 flex flex-col gap-2">
        {habits.map(({ kind, games }) => (
          <li key={kind} className="rounded-lg border border-ink/15 px-3 py-2 leading-tight">
            <strong className="block">{HABIT_NAMES[kind].name}</strong>
            <span className="text-base">
              In {games} of your last {total} games
            </span>
            <span className="mt-1 block text-base">{HABIT_NAMES[kind].advice}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

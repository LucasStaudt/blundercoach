import { Panel } from "@/components/ui/Panel";
import { readEyes, type TacticsProgress } from "@/core/tactics/record";

/** Com menos do que isso, a conta diz pouco. */
const ENOUGH = 5;

export function EyesCard({ tactics }: { tactics: TacticsProgress }) {
  return (
    <Panel className="p-5">
      <h2 className="font-display text-2xl">Your eyes</h2>
      <Eyes tactics={tactics} />
    </Panel>
  );
}

/** O que a pessoa costuma ver e deixar de ver: golpes que passam batido e fantasmas que ela persegue. */
export function Eyes({ tactics }: { tactics: TacticsProgress }) {
  const { real, ghosts } = readEyes(tactics);
  if (real.shown < ENOUGH || ghosts.shown < ENOUGH) {
    return (
      <p className="mt-2">
        After about 15 positions, we&apos;ll tell you what you do more: miss real chances, or chase ghosts.
      </p>
    );
  }
  const missed = 1 - real.seen / real.shown;
  const chased = ghosts.seen / ghosts.shown;
  return (
    <>
      <Bar name="Real chances you noticed" done={real.seen} total={real.shown} />
      <Bar name="Ghosts that fooled you" done={ghosts.seen} total={ghosts.shown} />
      <p className="mt-3">{advice(missed, chased)}</p>
    </>
  );
}

function Bar({ name, done, total }: { name: string; done: number; total: number }) {
  return (
    <div className="mt-3">
      <p className="flex justify-between gap-3">
        {name}
        <strong>
          {done} of {total}
        </strong>
      </p>
      <div aria-hidden="true" className="mt-1 h-4 border-2 border-ink bg-board-light">
        <div className="h-full bg-ground" style={{ width: `${(done / total) * 100}%` }} />
      </div>
    </div>
  );
}

/** Diferença a partir da qual dá para dizer que um dos lados pesa mais. */
const CLEAR = 0.15;

function advice(missed: number, chased: number) {
  if (missed - chased > CLEAR) {
    return "You tend to miss chances. At the start of each turn, look at every check and every capture, even the silly ones.";
  }
  if (chased - missed > CLEAR) {
    return "You tend to see ghosts. When a move looks great, stop and find their best answer before you play it.";
  }
  if (missed + chased < 2 * CLEAR) return "Sharp eyes. You know when to strike and when to wait.";
  return "You miss about as many chances as ghosts you chase. Take a little longer before each call.";
}

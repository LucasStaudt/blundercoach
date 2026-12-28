"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { updateProgress, useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { BADGES, closest, GROUPS, type Badge, type BadgeId } from "@/core/badges/badges";
import { isNew, seeBadges } from "@/core/badges/record";
import type { Progress } from "@/core/progress/progress";
import { SETS } from "@/core/skins/skins";
import { BadgePin } from "./BadgePin";

/** Todos os badges, em casas de tabuleiro. Escolher um mostra o que ele pede ou quando foi ganho. */
export function BadgeBoard() {
  const progress = useProgress();
  const [picked, setPicked] = useState<BadgeId | null>(null);
  // Os que eram novos ao abrir a página continuam com a etiqueta até ela sair.
  const [fresh, setFresh] = useState<readonly BadgeId[]>([]);
  const unseen = progress ? BADGES.filter((badge) => isNew(progress.badges, badge)).map(({ id }) => id) : [];
  if (unseen.some((id) => !fresh.includes(id))) setFresh([...fresh, ...unseen]);
  useEffect(() => {
    if (unseen.length > 0) updateProgress(seeBadges);
  }, [unseen.length]);

  const next = progress && closest(progress);
  const shown = BADGES.find(({ id }) => id === (picked ?? fresh[0])) ?? next ?? BADGES[0];
  const count = (badges: readonly Badge[]) => badges.filter(({ id }) => progress?.badges.earned[id] !== undefined).length;

  return (
    <>
      <h1 className="font-display text-3xl text-paper sm:text-4xl">Achievements</h1>
      <p className="mt-2 text-paper">
        Badges for what you do on the board, and for coming back to it.{" "}
        {progress && `You have ${count(BADGES)} of ${BADGES.length}.`}
      </p>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid gap-8">
          {GROUPS.map(({ id, name, badges }) => (
            <section key={id} aria-labelledby={`badges-${id}`}>
              <Panel>
                <h2
                  id={`badges-${id}`}
                  className="flex items-center justify-between gap-3 border-b-4 border-ink px-4 py-2 font-display text-xl"
                >
                  {name}
                  <span className="text-base tabular-nums">
                    {progress ? count(badges) : 0}/{badges.length}
                  </span>
                </h2>
                <ul className="grid grid-cols-3 sm:grid-cols-6">
                  {badges.map((badge, index) => (
                    <li key={badge.id} className={squareOf(index)}>
                      <Square
                        badge={badge}
                        earned={progress?.badges.earned[badge.id] !== undefined}
                        fresh={fresh.includes(badge.id)}
                        chosen={badge === shown}
                        onPick={() => setPicked(badge.id)}
                      />
                    </li>
                  ))}
                </ul>
              </Panel>
            </section>
          ))}
        </div>
        <div className="sticky bottom-20 z-1 max-lg:-mx-2 lg:top-8 lg:bottom-auto">
          {progress && <Details badge={shown} progress={progress} isNext={shown === next} />}
        </div>
      </div>
    </>
  );
}

/** Casas alternadas com três colunas no celular e seis no computador. */
function squareOf(index: number) {
  const dark = (columns: number) => (Math.floor(index / columns) + (index % columns)) % 2 === 1;
  return `${dark(3) ? "bg-board-dark" : "bg-board-light"} ${dark(6) ? "sm:bg-board-dark" : "sm:bg-board-light"}`;
}

interface SquareProps {
  badge: Badge;
  earned: boolean;
  fresh: boolean;
  chosen: boolean;
  onPick: () => void;
}

function Square({ badge: { id, name }, earned, fresh, chosen, onPick }: SquareProps) {
  return (
    <button
      type="button"
      aria-pressed={chosen}
      onClick={onPick}
      className="group relative flex h-full w-full flex-col items-center gap-1 px-1 pt-3 pb-2 text-center aria-pressed:bg-gold focus-visible:z-1"
    >
      <BadgePin
        id={id}
        locked={!earned}
        className="w-full max-w-26 transition-transform group-hover:-translate-y-1 motion-reduce:transition-none"
      />
      <span className="flex flex-1 items-center text-base leading-tight font-bold text-balance">{name}</span>
      <span className="sr-only">{earned ? "Won" : "Not won yet"}</span>
      {fresh && <span className="absolute top-1 right-1 border-2 border-ink bg-sun px-1 text-sm font-bold">New</span>}
    </button>
  );
}

const DATE = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" });

function Details({ badge, progress, isNext }: { badge: Badge; progress: Progress; isNext: boolean }) {
  const { id, name, text, how, href, set } = badge;
  const at = progress.badges.earned[id];
  const earned = at !== undefined;
  const goal = badge.goal(progress);
  const have = Math.min(goal.have, goal.need);
  return (
    <Panel className="p-3 lg:p-5">
      <div className="flex items-center gap-4 lg:block">
        <BadgePin id={id} locked={!earned} className="w-20 shrink-0 lg:mx-auto lg:w-44" />
        <div aria-live="polite" className="min-w-0 flex-1 lg:mt-3">
          {isNext && !earned && have > 0 && <p className="text-base font-bold">Closest to you</p>}
          <h2 className="font-display text-xl leading-tight lg:text-2xl">{name}</h2>
          {earned ? (
            <>
              <p className="mt-1 leading-snug">{text}</p>
              <p className="mt-2 text-base font-bold">
                {at > 0 ? `Won on ${DATE.format(at)}` : "Won before we kept dates"}
              </p>
            </>
          ) : (
            <>
              <p className="mt-1 leading-snug">{how}.</p>
              {goal.need > 1 && (
                <div className="mt-2 flex items-center gap-3">
                  <div
                    role="progressbar"
                    aria-label={`Progress to ${name}`}
                    aria-valuenow={have}
                    aria-valuemin={0}
                    aria-valuemax={goal.need}
                    className="h-4 flex-1 border-2 border-ink bg-board-light"
                  >
                    <div className="h-full bg-sun" style={{ width: `${(have / goal.need) * 100}%` }} />
                  </div>
                  <span className="text-base font-bold tabular-nums">
                    {have}/{goal.need}
                  </span>
                </div>
              )}
              <Link
                href={href}
                className="mt-3 inline-flex min-h-11 items-center border-2 border-ink bg-sun px-3 font-display text-base hover:bg-gold"
              >
                Go for it
              </Link>
            </>
          )}
          {set && (
            <p className="mt-2 text-base leading-snug max-lg:hidden">
              Comes with the{" "}
              <Link href="/pieces" className="font-bold underline">
                {SETS.find(({ id }) => id === set)!.name}
              </Link>{" "}
              piece set.
            </p>
          )}
        </div>
      </div>
    </Panel>
  );
}

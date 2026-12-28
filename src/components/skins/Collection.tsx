"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BoardPreview } from "@/components/board/BoardPreview";
import { ActionButton } from "@/components/board/MatchPanel";
import { updateProgress, useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { newSets, owns, receiveSets, SETS, type PieceSet, type SetId } from "@/core/skins/skins";
import { BoardCollection } from "./BoardCollection";
import { SetRows } from "./SetRows";
import { equip, useChosenSet } from "./useSkins";

/** Uma partida no meio, para ver todas as peças em ação. */
const SAMPLE = "r1b2rk1/pp3ppp/2nbpn2/q2p4/3P4/2NBPN2/PP3PPP/R1BQ1RK1";

/** A coleção: o que a pessoa tem, o que falta e como ganhar. */
export function Collection() {
  const progress = useProgress();
  const chosen = useChosenSet();
  // Os que eram novos ao abrir a página continuam com a etiqueta até ela sair.
  const [fresh, setFresh] = useState<readonly SetId[]>([]);
  const unseen = progress ? newSets(progress).map(({ id }) => id) : [];
  if (unseen.some((id) => !fresh.includes(id))) setFresh([...fresh, ...unseen]);
  useEffect(() => {
    if (unseen.length > 0) updateProgress(receiveSets);
  }, [unseen.length]);

  const owned = progress ? SETS.filter((set) => owns(progress, set)).length : 0;
  return (
    <>
      <h1 className="font-display text-3xl text-paper sm:text-4xl">Piece sets</h1>
      <p className="mt-2 text-paper">
        Win them by playing, then use them on every board. {progress && `You have ${owned} of ${SETS.length}.`}
      </p>
      <BoardCollection />
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="max-lg:hidden lg:sticky lg:top-8">
          <BoardPreview
            position={SAMPLE}
            set={chosen}
            label={`A game with the ${SETS.find(({ id }) => id === chosen)!.name} set`}
          />
        </div>
        <ul className="grid gap-6 md:grid-cols-2">
          {SETS.map((set) => (
            <li key={set.id}>
              <SetCard
                set={set}
                state={!progress ? "loading" : set.id === chosen ? "in-use" : owns(progress, set) ? "owned" : "locked"}
                goal={progress ? set.goal(progress) : { have: 0, need: 1 }}
                fresh={fresh.includes(set.id)}
              />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

interface SetCardProps {
  set: PieceSet;
  state: "loading" | "locked" | "owned" | "in-use";
  goal: { have: number; need: number };
  fresh: boolean;
}

function SetCard({ set, state, goal, fresh }: SetCardProps) {
  const { id, name, text, how, href } = set;
  const have = Math.min(goal.have, goal.need);
  return (
    <Panel className="flex h-full flex-col">
      <div className={`border-b-4 border-ink ${state === "locked" ? "opacity-75 grayscale" : ""}`}>
        <SetRows set={id} name={name} />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h2 className="flex items-center justify-between gap-3 font-display text-xl">
          {name}
          {fresh && <span className="border-2 border-ink bg-gold px-2 text-base">New</span>}
          {state === "locked" && <Padlock />}
        </h2>
        <p className="mt-1 leading-snug">{text}</p>
        <div className="mt-auto">
          {state === "locked" ? (
            <>
              <p className="mt-3 leading-snug">
                <Link href={href} className="font-bold underline">
                  {how}
                </Link>
              </p>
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
            </>
          ) : state === "in-use" ? (
            <p className="mt-4 flex min-h-12 items-center justify-center border-2 border-ink bg-gold font-bold">In use</p>
          ) : (
            <ActionButton onClick={() => equip(id)} disabled={state === "loading"}>
              Use this set
            </ActionButton>
          )}
        </div>
      </div>
    </Panel>
  );
}

function Padlock() {
  return (
    <svg viewBox="0 0 24 24" role="img" aria-label="Locked" className="size-7 shrink-0">
      <path d="M7 11V7a5 5 0 0 1 10 0v4" fill="none" stroke="var(--color-ink)" strokeWidth="3" />
      <path d="M4 11h16v11H4z" fill="var(--color-ink)" />
      <path d="M12 14v5" stroke="var(--color-gold)" strokeWidth="3" />
    </svg>
  );
}

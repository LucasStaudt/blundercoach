"use client";

import Link from "next/link";
import { BOARDS } from "@/core/skins/boards";
import { DUEL_IDS } from "@/core/chess/duel";
import { DIFFICULTIES, LABEL, difficultyOf, selectDifficulty, winsAt, type Road } from "@/core/road/road";
import { useProgress } from "@/components/play/useProgress";
import { updateRoad } from "@/components/town/updateRoad";
import { PieceIcon } from "@/components/board/PieceIcon";

const details = {
  easy: "Relaxed rivals, hints and takebacks.",
  medium: "The original story. Rivals ease up after losses.",
  hard: "Stronger rivals. No extra help after losses.",
};

export function DifficultyPicker() {
  const road = useProgress()?.road;
  return <fieldset className="mt-3">
    <legend className="font-display text-lg">Campaign difficulty</legend>
    <div className="segments mt-2">
      {DIFFICULTIES.map(mode => <button key={mode} type="button" disabled={!road}
        aria-pressed={difficultyOf(road)===mode}
        onClick={()=>updateRoad(current=>selectDifficulty(current,mode,Date.now()))}>
        {LABEL[mode]}
      </button>)}
    </div>
    <p className="mt-2 text-sm leading-snug">{details[difficultyOf(road)]} Each difficulty has its own save.</p>
  </fieldset>;
}

export function CampaignMedals({road}: {road: Road}) {
  return <section className="mt-4 grid items-center gap-3 rounded-xl bg-harbor p-4 text-white grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))]">
    <div>
      <h2 className="font-display text-lg">Campaign achievements</h2>
      <p className="text-sm text-slate-300">Clear all {DUEL_IDS.length} story duels on one difficulty to earn its crown and board.</p>
    </div>
    <ul className="grid grid-cols-3 gap-2">
      {DIFFICULTIES.map(mode => {
        const count = DUEL_IDS.filter(id=>winsAt(road,mode).includes(id)).length;
        const done = count === DUEL_IDS.length;
        return <li key={mode} className={"grid justify-items-center min-w-0 rounded-lg p-2 text-center text-sm [overflow-wrap:anywhere] " + (done?"bg-amberlight text-ink":"bg-white/8")}>
          <PieceIcon piece="k" className={done?"size-7":"size-7 opacity-60"}/>
          <strong>{LABEL[mode]}</strong>
          <span>{done?"Cleared":count + "/" + DUEL_IDS.length}</span>
          <Link className="font-bold underline" href="/pieces#boards">{BOARDS[mode].name}</Link>
        </li>;
      })}
    </ul>
  </section>;
}

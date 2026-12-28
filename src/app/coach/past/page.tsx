"use client";

import Link from "next/link";
import { useState } from "react";
import { ActionButton } from "@/components/board/MatchPanel";
import { PracticeMatch } from "@/components/coach/PracticeMatch";
import { useOwnGames } from "@/components/coach/ownGames";
import { useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { pastSnapshot } from "@/core/coach/rival";

export default function PastRoom() {
  const progress = useProgress();
  const openings = useOwnGames();
  const [past, setPast] = useState<ReturnType<typeof pastSnapshot>>(null);
  const [message,setMessage] = useState("");
  if (past) return <PracticeMatch title="Your past self" past={past} onBack={()=>setPast(null)}/>;
  const games = progress?.games ?? [];
  return <Panel className="mx-auto max-w-xl p-6">
    <h1 className="font-display text-3xl">Beat your past self</h1>
    <p className="mt-2">Face an approximation of your old Play rating and the opening moves saved on this device.</p>
    {games.length ? [0,30,90].map(days => <ActionButton key={days} onClick={()=>{
      const snapshot = pastSnapshot(games, openings, days ? Date.now() - days * 86400000 : games[0].at);
      setPast(snapshot);
      setMessage(snapshot ? "" : "There’s no Play result that early yet. Try the earliest saved game.");
    }}>{days ? days + " days ago" : "Earliest saved game"}</ActionButton>) :
      <Link className="mt-4 block font-bold underline" href="/play">Finish a rated game in Play to unlock your first snapshot</Link>}
    <p role="status">{message}</p>
    <Link href="/profile" className="mt-4 block underline">Back to profile</Link>
  </Panel>;
}

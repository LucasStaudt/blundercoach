"use client";

import { useEffect, useState } from "react";
import { ActionButton } from "@/components/board/MatchPanel";
import { eraseProgress, readProgress, readTheRest } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { downloadJson } from "@/lib/downloadJson";

/** Quando uma página quebra. Se a culpa for de algo salvo, daqui dá para levar uma cópia e recomeçar. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const [erasing, setErasing] = useState(false);
  useEffect(() => {
    console.error(error);
  }, [error]);

  function erase() {
    eraseProgress();
    setErasing(false);
    retry();
  }

  return (
    <Panel className="mx-auto max-w-xl p-5 sm:p-8">
      <h1 className="font-display text-3xl">Something broke</h1>
      <p className="mt-3">This page had a problem and stopped. Your progress is still on this device.</p>
      <ActionButton onClick={retry} main>
        Try again
      </ActionButton>
      <ActionButton onClick={() => downloadJson("blundercoach-progress.json", { progress: readProgress(), onThisDevice: readTheRest() })}>
        Download my data
      </ActionButton>
      {erasing ? (
        <div className="mt-4 border-2 border-ink bg-board-light p-3">
          <p className="font-bold">Erase everything BlunderCoach saved on this device? This can&apos;t be undone.</p>
          <ActionButton onClick={() => setErasing(false)}>Keep it</ActionButton>
          <ActionButton onClick={erase}>Erase it all</ActionButton>
        </div>
      ) : (
        <button type="button" onClick={() => setErasing(true)} className="mt-4 min-h-11 text-base font-bold underline">
          Still broken? Erase progress on this device
        </button>
      )}
    </Panel>
  );
}

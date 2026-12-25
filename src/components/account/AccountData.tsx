"use client";

import { useState, type ChangeEvent } from "react";
import { ActionButton } from "@/components/board/MatchPanel";
import { eraseProgress, readProgress, replaceProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { mergeProgress } from "@/core/progress/merge";
import { parseProgress } from "@/core/progress/progress";
import { AgeCheck } from "./AgeCheck";
import { deleteAccount, signOut, useAccount } from "./useAccount";

/** Entrar, sair, levar os dados embora e apagar tudo. */
export function AccountData() {
  const account = useAccount();
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState(false);
  const signedIn = account.status === "signed-in";

  function download() {
    const profile = signedIn ? { name: account.name, email: account.email } : null;
    const file = new Blob([JSON.stringify({ profile, progress: readProgress() }, null, 2)], {
      type: "application/json",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "blundercoach-progress.json";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  async function restore(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const text = await file.text();
    const saved = parseProgress(readSaved(text));
    const { coach, games, openings, rating, road } = saved;
    if (!rating && !road.hero && games.length + coach.games.length + openings.length + road.won.length === 0) {
      return setNotice("That file has no BlunderCoach progress.");
    }
    replaceProgress((current) => mergeProgress(current, saved));
    setNotice("Your progress is back.");
  }

  async function run(action: () => Promise<void>, done: string, failed: string) {
    setNotice("");
    try {
      await action();
      setNotice(done);
    } catch {
      setNotice(failed);
    }
  }

  function erase() {
    setDeleting(false);
    if (signedIn) {
      void run(deleteAccount, "Your account and progress are gone.", "We could not delete your account. Please try again.");
    } else {
      eraseProgress();
      setNotice("Your progress is gone from this device.");
    }
  }

  return (
    <Panel className="p-5">
      <h2 className="font-display text-2xl">{signedIn ? "Your account" : "Keep your progress"}</h2>
      {signedIn ? (
        <p className="mt-2 break-words">
          {account.name}
          <br />
          {account.email}
          <br />
          <span className="text-ink-soft">
            {account.synced ? "Progress saved to your account." : "Saving your progress…"}
          </span>
        </p>
      ) : (
        <p className="mt-2">
          Your progress is saved in this browser only. If you clear its data, it goes too.
        </p>
      )}
      {account.status === "signed-out" && <AgeCheck />}
      <ActionButton onClick={download}>Download my data</ActionButton>
      <label className="mt-4 flex min-h-12 cursor-pointer items-center justify-center border-2 border-ink px-4 font-bold hover:bg-board-light has-focus-visible:outline-3 has-focus-visible:outline-offset-2">
        Restore from a file
        <input type="file" accept="application/json,.json" onChange={restore} className="sr-only" />
      </label>
      {signedIn && (
        <ActionButton
          onClick={() => run(signOut, "You signed out.", "Your progress is not saved yet, so we kept you signed in. Check your connection.")}
        >
          Sign out
        </ActionButton>
      )}
      {deleting ? (
        <div className="mt-4 border-2 border-ink bg-board-light p-3">
          <p className="font-bold">
            {signedIn
              ? "Delete your account, ratings, games, pawns, coach notes and Road To GM hero? This can't be undone."
              : "Erase your ratings, games, pawns, coach notes and Road To GM hero from this device? This can't be undone."}
          </p>
          <ActionButton onClick={() => setDeleting(false)}>Keep it</ActionButton>
          <ActionButton onClick={erase}>{signedIn ? "Delete my account" : "Erase it all"}</ActionButton>
        </div>
      ) : (
        <div className="mt-6 border-t-2 border-ink/20 pt-2">
          <button type="button" onClick={() => setDeleting(true)} className="min-h-11 text-base font-bold underline">
            {signedIn ? "Delete account" : "Erase progress"}
          </button>
        </div>
      )}
      <p role="status" className="mt-3 font-bold empty:hidden">
        {notice}
      </p>
    </Panel>
  );
}

/** O arquivo baixado guarda o progresso ao lado do perfil. */
function readSaved(text: string) {
  try {
    return JSON.stringify(JSON.parse(text)?.progress ?? null);
  } catch {
    return null;
  }
}

"use client";

import { useState, type ChangeEvent } from "react";
import { ActionButton } from "@/components/board/MatchPanel";
import { eraseProgress, readProgress, readTheRest, replaceProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { mergeProgress } from "@/core/progress/merge";
import { EMPTY_PROGRESS, parseProgress } from "@/core/progress/progress";
import { downloadJson } from "@/lib/downloadJson";
import { AgeCheck } from "./AgeCheck";
import { deleteAccount, signOut, UnsavedProgress, useAccount } from "./useAccount";

/** Um progresso cheio tem uns 200 mil bytes, e o arquivo pode ser um pouco maior por causa dos espaços. */
const LARGEST_FILE = 2_000_000;
const SYNC_TEXT = {
  saving: "Saving your progress…",
  saved: "Progress saved to your account.",
  failed: "We couldn't save to your account. Your progress is still on this device, and we'll try again.",
};

/** Entrar, sair, levar os dados embora e apagar tudo. */
export function AccountData() {
  const account = useAccount();
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [stuck, setStuck] = useState(false);
  const signedIn = account.status === "signed-in";

  function download() {
    const profile = signedIn
      ? { id: account.id, name: account.name, email: account.email, picture: account.picture, createdAt: account.createdAt }
      : null;
    downloadJson("blundercoach-progress.json", { profile, progress: readProgress(), onThisDevice: readTheRest() });
  }

  async function restore(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > LARGEST_FILE) return setNotice("That file is too big to be from BlunderCoach.");
    const saved = parseProgress(readSaved(await file.text()));
    if (JSON.stringify(saved) === JSON.stringify(EMPTY_PROGRESS)) {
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

  async function leave(force: boolean) {
    setNotice("");
    try {
      await signOut(force);
      setStuck(false);
      setNotice("You signed out.");
    } catch (error) {
      if (!(error instanceof UnsavedProgress)) {
        setStuck(false);
        setNotice("Sign-out could not be confirmed. Check your connection and try again.");
        return;
      }
      setStuck(true);
      setNotice(
        "We couldn't save your latest progress to your account, so we kept you signed in. If you sign out anyway, what isn't saved is erased from this device.",
      );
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
          <span className="text-ink-soft">{SYNC_TEXT[account.sync]}</span>
        </p>
      ) : (
        <p className="mt-2">
          Your progress is saved in this browser only. If you clear its data, it goes too.
        </p>
      )}
      {account.status === "signed-out" && <AgeCheck />}
      <ActionButton onClick={download}>Download my data</ActionButton>
      <label className="action-quiet mt-4 cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-2">
        Restore from a file
        <input type="file" accept="application/json,.json" onChange={restore} className="sr-only" />
      </label>
      {signedIn && (
        <ActionButton onClick={() => leave(stuck)}>{stuck ? "Sign out anyway" : "Sign out"}</ActionButton>
      )}
      {deleting ? (
        <div className="note mt-4">
          <p className="font-bold">
            {signedIn
              ? "Delete your account, ratings, games, pawns, coach notes and Road To GM hero? This can't be undone."
              : "Erase your ratings, games, pawns, coach notes and Road To GM hero from this device? This can't be undone."}
          </p>
          <ActionButton onClick={() => setDeleting(false)}>Keep it</ActionButton>
          <ActionButton onClick={erase}>{signedIn ? "Delete my account" : "Erase it all"}</ActionButton>
        </div>
      ) : (
        <div className="mt-4 border-t border-ink/10 pt-2">
          <button type="button" onClick={() => setDeleting(true)} className="text-link text-base">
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

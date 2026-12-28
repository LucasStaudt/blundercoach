"use client";

import { useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";
import { eraseProgress, readProgress, replaceProgress, subscribe as subscribeProgress } from "@/components/play/useProgress";
import { mergeProgress } from "@/core/progress/merge";
import { parseProgress } from "@/core/progress/progress";
import { browserSupabase } from "@/lib/supabase/client";

export type Account =
  | { status: "off" | "loading" | "signed-out" }
  | {
      status: "signed-in";
      id: string;
      name: string;
      email: string;
      picture: string | null;
      createdAt: string;
      sync: "saving" | "saved" | "failed";
    };

/** De quem é o progresso guardado neste navegador, para nunca misturar duas contas. */
const OWNER_KEY = "blundercoach.owner";
const SAVE_DELAY_MS = 1500;
const LOADING: Account = { status: "loading" };

const listeners = new Set<() => void>();
let account: Account = LOADING;
let started = false;
let saveTimer: ReturnType<typeof setTimeout> | undefined;

function publish(next: Account) {
  account = next;
  for (const listener of listeners) listener();
}

function start() {
  if (started) return;
  started = true;
  const connection = browserSupabase();
  if (!connection) return publish({ status: "off" });
  connection.then(
    (supabase) => {
      supabase.auth.onAuthStateChange((_event, session) => {
        // O Supabase pede para não chamar o próprio cliente dentro deste aviso.
        setTimeout(() => enter(session?.user ?? null), 0);
      });
      subscribeProgress(() => {
        if (account.status !== "signed-in") return;
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => void sync(), SAVE_DELAY_MS);
      });
      window.addEventListener("online", () => void sync());
    },
    () => publish({ status: "off" }),
  );
}

function enter(user: User | null) {
  if (!user) return publish({ status: "signed-out" });
  if (account.status === "signed-in" && account.id === user.id) return;
  const owner = localStorage.getItem(OWNER_KEY);
  if (owner && owner !== user.id) eraseProgress();
  localStorage.setItem(OWNER_KEY, user.id);
  publish({
    status: "signed-in",
    id: user.id,
    name: user.user_metadata.full_name ?? user.email ?? "Player",
    email: user.email ?? "",
    picture: user.user_metadata.avatar_url ?? null,
    createdAt: user.created_at,
    sync: "saving",
  });
  void sync();
}

/** Junta o que está na conta com o que está aqui e guarda o resultado nos dois lugares. */
async function sync() {
  const supabase = await browserSupabase();
  if (!supabase || account.status !== "signed-in") return;
  const { id } = account;
  const { data, error } = await supabase.from("progress").select("data").maybeSingle();
  if (account.status !== "signed-in" || account.id !== id) return;
  if (error) return publish({ ...account, sync: "failed" });
  const saved = JSON.stringify(data?.data ?? null);
  const merged = mergeProgress(readProgress(), parseProgress(saved));
  const text = JSON.stringify(merged);
  if (text !== JSON.stringify(readProgress())) replaceProgress(() => merged);
  const stale = text !== JSON.stringify(parseProgress(saved));
  const failed =
    stale &&
    (await supabase
      .from("progress")
      .upsert({ user_id: id, data: merged, updated_at: new Date().toISOString() })).error;
  if (account.status === "signed-in" && account.id === id) publish({ ...account, sync: failed ? "failed" : "saved" });
}

export async function signIn() {
  const supabase = await browserSupabase();
  if (!supabase) return;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${location.origin}/auth/callback`, scopes: "openid email profile" },
  });
  if (error) throw error;
}

function forget() {
  clearTimeout(saveTimer);
  publish({ status: "signed-out" });
  localStorage.removeItem(OWNER_KEY);
  eraseProgress();
}

/**
 * Sai da conta e limpa este navegador. O progresso continua guardado na conta. Se o que é novo não
 * puder ser salvo, só sai com `force`, para ninguém perder nada sem saber.
 */
export async function signOut(force = false) {
  const supabase = await browserSupabase();
  if (!supabase) return;
  clearTimeout(saveTimer);
  await sync();
  if (!force && account.status === "signed-in" && account.sync === "failed") {
    throw new Error("O progresso não foi salvo.");
  }
  await supabase.auth.signOut({ scope: "local" });
  forget();
}

/** Apaga a conta e tudo o que está nela, sem volta. */
export async function deleteAccount() {
  const supabase = await browserSupabase();
  if (!supabase) return;
  const { error } = await supabase.rpc("delete_account");
  if (error) throw error;
  await supabase.auth.signOut({ scope: "local" });
  forget();
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAccount(): Account {
  return useSyncExternalStore(subscribe, () => account, () => LOADING);
}

"use client";

import { useEffect, useState } from "react";
import countries from "@/core/road/federations.json";
import world from "@/core/road/world-ranking.json";
import brazil from "@/core/road/brazil-ranking.json";
import { browserSupabase } from "@/lib/supabase/client";

type Player = { name: string; rating: number; id?: string; fed?: string };
type Snapshot = {
  edition: string;
  countries: Record<string, Player[]>;
  world: (Player & { fed: string })[];
};

const bundled: Snapshot = { edition: "2026-12", countries, world };
let pending: Promise<Snapshot> | undefined;

async function latest(): Promise<Snapshot> {
  const db = await browserSupabase();
  if (!db) return bundled;
  const { data, error } = await db.from("fide_ratings")
    .select("edition,countries,world").eq("id", 1).maybeSingle();
  if (error || !data || data.edition < bundled.edition ||
      data.world?.length !== 100 || !data.countries) return bundled;
  return data;
}

// Share the read across the atlas, trip planner and ranking during the session.
export function useFide() {
  const [snapshot, setSnapshot] = useState(bundled);
  useEffect(() => {
    let active = true;
    pending ??= latest().catch(() => bundled);
    pending.then(value => { if (active) setSnapshot(value); });
    return () => { active = false; };
  }, []);
  return { ...snapshot, local: snapshot === bundled };
}

// Request only the chosen country's JSON subtree, never all national lists.
const lists = new Map<string, Promise<Player[] | null>>();

async function nationalList(code: string, edition: string): Promise<Player[] | null> {
  const db = await browserSupabase();
  if (!db || !/^[A-Z]{2}$/.test(code)) return null;
  const { data } = await db.from("fide_ratings")
    .select(`players:national->${code}`).eq("id", 1).eq("edition", edition)
    .maybeSingle().overrideTypes<{ players: Player[] } | null, { merge: false }>();
  return Array.isArray(data?.players) ? data.players : null;
}

export function useRanking(country?: string) {
  const { countries, world, edition, local } = useFide();
  const [loaded, setLoaded] = useState<{ key: string; rows: Player[] }>();
  const key = edition + country;
  useEffect(() => {
    if (!country || local) return;
    let active = true;
    const request = lists.get(key) ?? nationalList(country, edition).catch(() => null);
    lists.set(key, request);
    request.then(rows => {
      if (active && rows?.length) setLoaded({ key, rows });
    });
    return () => { active = false; };
  }, [country, edition, key, local]);

  const rows: Player[] = !country ? world : loaded?.key === key ? loaded.rows :
    local && country === "BR" ? brazil : countries[country] ?? [];
  return { rows, edition, local };
}

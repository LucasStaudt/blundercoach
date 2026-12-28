"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readProgress, subscribe } from "@/components/play/useProgress";
import { BADGES, type Badge } from "@/core/badges/badges";
import { isNew } from "@/core/badges/record";
import { BadgePin } from "./BadgePin";

const SHOWN_MS = 7000;

/** Os que ainda não foram vistos. O que vem com um conjunto de peças aparece na festa dele. */
const unseen = () => BADGES.filter((badge) => !badge.set && isNew(readProgress().badges, badge));

/** O aviso de que a pessoa acabou de ganhar um badge, em qualquer página. */
export function NewBadge() {
  const [won, setWon] = useState<readonly Badge[]>([]);

  useEffect(() => {
    // O que já estava ganho ao abrir o site espera na página, sem interromper.
    let known = unseen();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = subscribe(() => {
      const now = unseen();
      const fresh = now.filter((badge) => !known.includes(badge));
      known = now;
      // Ver a página, ou apagar tudo, também tira o aviso.
      setWon((shown) => {
        const next = [...shown.filter((badge) => now.includes(badge)), ...fresh];
        return next.length === 0 && shown.length === 0 ? shown : next;
      });
      if (fresh.length === 0) return;
      clearTimeout(timer);
      timer = setTimeout(() => setWon([]), SHOWN_MS);
    });
    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  const [first, ...rest] = won;
  return (
    <div role="status">
      {first && (
        <Link
          href="/achievements"
          className="pointer-events-auto flex items-center gap-3 border-4 border-ink bg-paper py-2 pr-5 pl-3 shadow-block hover:bg-board-light"
        >
          <BadgePin id={first.id} className="size-16 shrink-0" />
          <span className="leading-tight">
            <span className="block text-base">{rest.length > 0 ? `${won.length} new badges` : "New badge"}</span>
            <strong className="block font-display text-xl font-normal">{first.name}</strong>
            {rest.length > 0 && <span className="text-base">and {rest.map(({ name }) => name).join(", ")}</span>}
          </span>
        </Link>
      )}
    </div>
  );
}

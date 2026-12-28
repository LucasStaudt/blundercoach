"use client";

import { useEffect, useState } from "react";
import { ActionButton } from "@/components/board/MatchPanel";
import { readProgress, subscribe, updateProgress } from "@/components/play/useProgress";
import { useModal } from "@/components/ui/useModal";
import { BadgePin } from "@/components/badges/BadgePin";
import { badgeWith } from "@/core/badges/badges";
import { newSets, receiveSets, SETS, type SetId } from "@/core/skins/skins";
import { CODES, SkinIcon } from "./SkinShape";
import styles from "./NewSet.module.css";
import { equip } from "./useSkins";

/** Tempo para a pessoa ver que venceu antes de a festa cobrir o tabuleiro. */
const WAIT_MS = 1800;
const CONFETTI = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  background: ["var(--color-sun)", "var(--color-gold)", "var(--color-board-dark)", "var(--color-paper)"][i % 4],
  animationDelay: `${(i * 83) % 700}ms`,
  animationDuration: `${1800 + ((i * 131) % 1100)}ms`,
}));

/** A festa de quem acabou de ganhar um conjunto, em qualquer página. */
export function NewSet() {
  const [queue, setQueue] = useState<readonly SetId[]>([]);

  useEffect(() => {
    // O que já estava ganho ao abrir o site não interrompe nada: aparece no início e na coleção.
    let known = newSets(readProgress()).map(({ id }) => id);
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const unsubscribe = subscribe(() => {
      const now = newSets(readProgress()).map(({ id }) => id);
      const won = now.filter((id) => !known.includes(id));
      known = now;
      if (won.length === 0) return;
      const timer = setTimeout(() => {
        timers.delete(timer);
        // A pessoa pode ter aberto a coleção, ou apagado tudo, enquanto isso.
        const still = newSets(readProgress()).map(({ id }) => id);
        setQueue((queue) => [...queue, ...won.filter((id) => still.includes(id))]);
      }, WAIT_MS);
      timers.add(timer);
    });
    return () => {
      unsubscribe();
      timers.forEach(clearTimeout);
    };
  }, []);

  if (queue.length === 0) return null;
  const [id, ...rest] = queue;
  const close = () => {
    if (rest.length === 0) updateProgress(receiveSets);
    setQueue(rest);
  };
  return (
    <Party
      key={id}
      id={id}
      onUse={() => {
        equip(id);
        setQueue(rest);
      }}
      onClose={close}
    />
  );
}

function Party({ id, onUse, onClose }: { id: SetId; onUse: () => void; onClose: () => void }) {
  const modal = useModal(id, onClose);
  const { name, text } = SETS.find((set) => set.id === id)!;
  const badge = badgeWith(id);
  return (
    <div className="fixed inset-0 z-30 grid place-items-center overflow-hidden bg-ink/70 p-4">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {CONFETTI.map((style, index) => (
          <span key={index} className={styles.confetti} style={style} />
        ))}
      </div>
      <section
        {...modal}
        aria-labelledby="new-set"
        className="relative max-h-full w-full max-w-md overflow-y-auto border-4 border-ink bg-paper p-5 text-center shadow-block outline-none"
      >
        <p className="font-bold">You won a new piece set</p>
        <h2 id="new-set" className="font-display text-3xl">
          {name}
        </h2>
        <div className="mt-3 grid grid-cols-6 border-4 border-ink">
          {CODES.map((piece, column) => (
            <div key={piece} className={column % 2 ? "bg-board-dark" : "bg-board-light"}>
              <SkinIcon set={id} piece={piece} className={`${styles.piece} w-full p-[4%]`} />
              <SkinIcon set={id} piece={piece} color="black" className={`${styles.piece} w-full p-[4%]`} />
            </div>
          ))}
        </div>
        <p className="mt-3 leading-snug">{text}</p>
        {badge && (
          <p className="mt-3 flex items-center justify-center gap-2 border-2 border-ink bg-board-light p-2 text-left leading-snug">
            <BadgePin id={badge.id} className="size-14 shrink-0" />
            <span>
              With the <strong>{badge.name}</strong> badge
            </span>
          </p>
        )}
        <ActionButton onClick={onUse} main>
          Play with them
        </ActionButton>
        <ActionButton onClick={onClose}>Keep my current pieces</ActionButton>
      </section>
    </div>
  );
}

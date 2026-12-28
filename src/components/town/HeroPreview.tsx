"use client";

import { useEffect, useRef, useState } from "react";
import type { Look } from "@/core/road/looks";
import type { Age } from "./ages";
import type { HeroStage, View } from "./scene/heroStage";

const AGE_NAMES: readonly { age: Age; label: string }[] = [
  { age: "kid", label: "Kid" },
  { age: "teen", label: "Teen" },
];
const TURN = Math.PI / 2;
const BUTTON = "option min-h-11 px-3 text-base font-bold";

interface HeroPreviewProps {
  look: Look;
  view: View;
  /** A idade em que o personagem está na história. */
  start: Age;
}

/** O aventureiro ilustrado, montado com o que a pessoa escolheu até agora. */
export function HeroPreview({ look, view, start }: HeroPreviewProps) {
  const container = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<HeroStage | null>(null);
  const [age, setAge] = useState<Age>(start);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let closed = false;
    let opened: HeroStage | null = null;
    async function open() {
      try {
        const { createHeroStage } = await import("./scene/heroStage");
        if (closed) return;
        opened = createHeroStage(container.current!);
        setStage(opened);
      } catch (error) {
        console.error(error);
        if (!closed) setStatus("failed");
      }
    }
    void open();
    return () => {
      closed = true;
      opened?.dispose();
      setStage(null);
    };
  }, [attempt]);

  useEffect(() => {
    if (!stage) return;
    let current = true;
    stage.show(look, age).then(
      () => current && setStatus("ready"),
      (error) => {
        console.error(error);
        if (current) setStatus("failed");
      },
    );
    return () => {
      current = false;
    };
  }, [stage, look, age]);

  useEffect(() => stage?.frame(view), [stage, view]);

  return (
    <div className="rounded-lg border border-ink/15 relative h-full min-h-0 bg-[#ede1c6]">
      <div ref={container} className="absolute inset-0" />
      {status !== "ready" && (
        <div role="status" className="absolute inset-0 grid place-content-center gap-2 p-4 text-center">
          {status === "loading" ? (
            <p>Getting dressed…</p>
          ) : (
            <>
              <p>We couldn&apos;t load the preview. You can still choose and play.</p>
              <button
                type="button"
                onClick={() => {
                  setStatus("loading");
                  setAttempt(attempt + 1);
                }}
                className={`${BUTTON} mx-auto`}
              >
                Try again
              </button>
            </>
          )}
        </div>
      )}
      <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2">
        <button type="button" onClick={() => stage?.turn(-TURN)} aria-label="Turn left" className={BUTTON}>
          ↶
        </button>
        <div role="group" aria-label="See your character as a" className="flex">
          {AGE_NAMES.map(({ age: option, label }) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === age}
              onClick={() => setAge(option)}
              className={`${BUTTON} not-first:rounded-l-none not-last:rounded-r-none not-first:-ml-px`}
            >
              {label}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => stage?.turn(TURN)} aria-label="Turn right" className={BUTTON}>
          ↷
        </button>
      </div>
    </div>
  );
}

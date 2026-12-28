"use client";

import { useEffect, useState } from "react";
import { formatTime, timeLeft, type Clock } from "@/core/chess/clock";
import type { Color } from "@/core/chess/game";

const LOW_TIME_MS = 20_000;

/** O tempo de um lado, que anda sozinho enquanto é a vez dele. */
export function ClockFace({ clock, side, label, small = false }: { clock: Clock; side: Color; label: string; small?: boolean }) {
  const [now, setNow] = useState(clock.since);
  const running = clock.running === side;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(timer);
  }, [running]);

  const left = timeLeft(clock, side, Math.max(now, clock.since));
  if (small) {
    return (
      <span className={`flex items-center border-l border-ink/10 px-2 ${background(running, left)}`}>
        <span className="sr-only">{label}</span>
        <strong role="timer" className="font-display text-base font-normal tabular-nums">
          {formatTime(left)}
        </strong>
      </span>
    );
  }
  return (
    <div className={`rounded-lg border border-ink/15 px-3 py-1 ${background(running, left)}`}>
      <span className="block text-base leading-tight">{label}</span>
      <strong role="timer" className="font-display text-2xl font-normal tabular-nums">
        {formatTime(left)}
      </strong>
    </div>
  );
}

function background(running: boolean, left: number) {
  if (running && left < LOW_TIME_MS) return "bg-sun";
  return running ? "bg-lagoon text-white" : "bg-paper";
}

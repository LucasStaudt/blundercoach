"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProgress } from "@/components/play/useProgress";
import { levelOf } from "@/core/progress/level";
import { useAccount } from "./useAccount";

/** Leva ao progresso. Com o login configurado, também é por onde a pessoa entra na conta. */
export function AccountButton() {
  const account = useAccount();
  const points = useProgress()?.points ?? 0;
  const here = usePathname() === "/profile";
  const signedIn = account.status === "signed-in";
  return (
    <Link
      href="/profile"
      aria-current={here ? "page" : undefined}
      className={`flex min-h-11 max-w-56 items-center gap-2 border-2 border-ink px-3 font-bold ${here ? "bg-gold" : "hover:bg-board-light"}`}
    >
      <span className="truncate">
        {signedIn ? account.name : account.status === "signed-out" ? "Sign in" : "Progress"}
      </span>
      {points > 0 && (
        <span className="shrink-0 border border-ink bg-gold px-1.5 text-base">
          <span className="sr-only">Level </span>
          <span aria-hidden="true">Lv </span>
          {levelOf(points).number}
        </span>
      )}
    </Link>
  );
}

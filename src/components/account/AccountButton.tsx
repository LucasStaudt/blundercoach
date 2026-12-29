"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TrailIcon } from "@/components/ui/TrailIcon";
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
      href={account.status === "signed-out" ? "/profile#account" : "/profile"}
      aria-current={here ? "page" : undefined}
      className={`flex min-h-11 max-w-56 items-center gap-2 rounded-lg px-3 font-semibold ${here ? "bg-[#373052] text-mint" : "hover:bg-white/10"}`}
    >
      <TrailIcon name="/profile" className="size-6 shrink-0" />
      <span className="truncate">
        {signedIn ? account.name : account.status === "signed-out" ? "Sign in" : "Profile"}
      </span>
      {points > 0 && (
        <span className="shrink-0 rounded bg-white/10 px-2 py-1 text-xs text-mint">
          <span className="sr-only">Level </span>
          <span aria-hidden="true">Lv </span>
          {levelOf(points).number}
        </span>
      )}
    </Link>
  );
}

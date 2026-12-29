"use client";

import { useSearchParams } from "next/navigation";
import { PlayGame } from "@/components/board/PlayGame";

export function PlayContent() {
  const level = useSearchParams().get("level");
  return <PlayGame initialLevel={level ?? undefined} />;
}

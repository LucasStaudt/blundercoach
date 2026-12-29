"use client";

import { useSearchParams } from "next/navigation";
import { COUNTRIES } from "@/core/road/countries";
import { RoadGame } from "@/components/town/RoadGame";

export function TownContent() {
  const visits = useSearchParams().getAll("visit");
  const visit = visits.length === 1 ? visits[0] : undefined;
  return <RoadGame visit={visit && COUNTRIES.includes(visit) ? visit : undefined} />;
}

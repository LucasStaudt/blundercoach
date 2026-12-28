import { Suspense } from "react";
import type { Metadata } from "next";
import { COUNTRIES } from "@/core/road/countries";
import { RoadGame } from "@/components/town/RoadGame";

export const metadata: Metadata = { title: "The town · Road To GM" };

type Props = {searchParams:Promise<{visit?:string|string[]}>};

export default function TownPage(props: Props) {
  return <Suspense fallback={<div className="h-[36rem]" />}><TownContent {...props} /></Suspense>;
}

async function TownContent({searchParams}: Props) {
  const {visit} = await searchParams;
  return <RoadGame visit={typeof visit === "string" && COUNTRIES.includes(visit) ? visit : undefined} />;
}

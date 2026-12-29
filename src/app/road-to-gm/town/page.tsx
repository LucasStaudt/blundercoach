import { Suspense } from "react";
import type { Metadata } from "next";
import { TownContent } from "./TownContent";

export const metadata: Metadata = { title: "The town · Road To GM" };

export default function TownPage() {
  return <Suspense fallback={<div className="h-[36rem]" />}><TownContent /></Suspense>;
}

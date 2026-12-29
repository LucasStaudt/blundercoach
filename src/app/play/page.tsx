import { Suspense } from "react";
import type { Metadata } from "next";
import { PlayContent } from "./PlayContent";

export const metadata: Metadata = { title: "Play" };

export default function PlayPage() {
  return <Suspense fallback={<div className="h-[36rem]" />}><PlayContent /></Suspense>;
}

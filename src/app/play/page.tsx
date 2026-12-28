import { Suspense } from "react";
import type { Metadata } from "next";
import { PlayGame } from "@/components/board/PlayGame";

export const metadata: Metadata = { title: "Play" };

type Props = {searchParams:Promise<{level?:string}>};

export default function PlayPage(props: Props) {
  return <Suspense fallback={<div className="h-[36rem]" />}><PlayContent {...props} /></Suspense>;
}

async function PlayContent({searchParams}: Props) {
  return <PlayGame initialLevel={(await searchParams).level} />;
}

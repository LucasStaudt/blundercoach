import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DuelGame } from "@/components/board/DuelGame";
import { DUEL_IDS, SIDE_DUEL_IDS, type DuelId } from "@/core/chess/duel";
import { STORY } from "@/core/road/story";

export function generateStaticParams() {
  return ALL.map((duel) => ({ duel }));
}

const ALL: readonly DuelId[] = [...DUEL_IDS, ...SIDE_DUEL_IDS];

const findDuel = (name: string): DuelId | undefined => ALL.find((id) => id === name);

export async function generateMetadata({ params }: PageProps<"/road-to-gm/duel/[duel]">): Promise<Metadata> {
  const duel = findDuel((await params).duel);
  return { title: duel ? STORY[duel].title : "Road To GM" };
}

export default function DuelPage({ params }: PageProps<"/road-to-gm/duel/[duel]">) {
  return (
    <Suspense>
      <ChosenDuel params={params} />
    </Suspense>
  );
}

async function ChosenDuel({ params }: Pick<PageProps<"/road-to-gm/duel/[duel]">, "params">) {
  const duel = findDuel((await params).duel);
  if (!duel) notFound();
  return <DuelGame key={duel} id={duel} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FamousGame } from "@/components/tactics/FamousGame";
import { FAMOUS } from "@/core/tactics/famous";

export function generateStaticParams() {
  return FAMOUS.map(({ id }) => ({ game: id }));
}

const findPosition = (name: string) => FAMOUS.find(({ id }) => id === name);

export async function generateMetadata({ params }: PageProps<"/tactics/famous/[game]">): Promise<Metadata> {
  return { title: findPosition((await params).game)?.title ?? "Famous positions" };
}

export default function FamousGamePage({ params }: PageProps<"/tactics/famous/[game]">) {
  return (
    <Suspense>
      <ChosenPosition params={params} />
    </Suspense>
  );
}

async function ChosenPosition({ params }: Pick<PageProps<"/tactics/famous/[game]">, "params">) {
  const position = findPosition((await params).game);
  if (!position) notFound();
  return <FamousGame key={position.id} id={position.id} />;
}

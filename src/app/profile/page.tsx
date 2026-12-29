import { ChessDNA } from "@/components/coach/ChessDNA";
import { BlunderDNA } from "@/components/road/SideQuest";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountData } from "@/components/account/AccountData";
import { BadgesCard } from "@/components/badges/BadgesCard";
import { CoachProgress } from "@/components/coach/CoachProgress";
import { PlayProgress } from "@/components/play/PlayProgress";
import { PowersProgress } from "@/components/powers/PowersProgress";
import { TacticsProgressPanel } from "@/components/tactics/TacticsProgressPanel";
import { EstimateCard } from "@/components/progress/EstimateCard";
import { LevelCard } from "@/components/progress/LevelCard";
import { Ratings } from "@/components/progress/Ratings";
import { SetsCard } from "@/components/skins/SetsCard";
import { RoadProgress } from "@/components/town/RoadProgress";

export const metadata: Metadata = { title: "Your profile" };

async function SignInError({ searchParams }: Pick<PageProps<"/profile">, "searchParams">) {
  if ((await searchParams).signin !== "failed") return null;
  return (
    <p role="alert" className="mt-4 rounded-xl bg-sun p-3 font-bold">
      Google sign-in did not finish. Your progress is safe, so please try again.
    </p>
  );
}

export default function ProfilePage({ searchParams }: PageProps<"/profile">) {
  return (
    <>
      <h1 className="font-display text-3xl text-paper sm:text-4xl">Your profile</h1>
      <Suspense>
        <SignInError searchParams={searchParams} />
      </Suspense>
      <div className="mt-6 grid gap-6">
        <ChessDNA full />
        <LevelCard />
        <Ratings />
      </div>
      {/* Os cartões têm alturas bem diferentes: em colunas, um preenche o vão do outro. */}
      <div className="mt-6 *:mb-6 *:break-inside-avoid lg:columns-2 lg:gap-6">
        <EstimateCard />
        <BlunderDNA />
        <PlayProgress />
        <TacticsProgressPanel />
        <CoachProgress />
        <PowersProgress />
        <RoadProgress />
        <BadgesCard />
        <SetsCard />
        <AccountData />
      </div>
    </>
  );
}

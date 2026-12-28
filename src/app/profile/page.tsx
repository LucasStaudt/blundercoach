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
    <p role="alert" className="mt-4 border-4 border-ink bg-sun p-3 font-bold">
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
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid gap-8">
          <LevelCard />
          <BadgesCard />
          <BlunderDNA />
          <Ratings />
          <EstimateCard />
          <SetsCard />
        </div>
        <div className="grid items-start gap-8 lg:col-span-2 lg:grid-cols-2">
          <PlayProgress />
          <TacticsProgressPanel />
          <CoachProgress />
          <PowersProgress />
          <RoadProgress />
        </div>
        <div className="lg:col-start-2 lg:row-start-1">
          <AccountData />
        </div>
      </div>
    </>
  );
}

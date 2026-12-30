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

import { SignInError } from "./SignInError";

export default function ProfilePage() {
  return (
    <>
      <h1 className="font-display text-3xl text-paper sm:text-4xl">Your profile</h1>
      <div className="mt-4 grid gap-4">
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
        <section id="account" className="scroll-mt-6">
          <Suspense>
            <SignInError />
          </Suspense>
          <AccountData />
        </section>
      </div>
    </>
  );
}

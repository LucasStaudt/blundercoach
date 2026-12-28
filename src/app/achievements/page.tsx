import type { Metadata } from "next";
import { BadgeBoard } from "@/components/badges/BadgeBoard";
import { BADGES } from "@/core/badges/badges";

export const metadata: Metadata = {
  title: "Achievements",
  description: `${BADGES.length} badges to win by playing chess on BlunderCoach.`,
};

export default function AchievementsPage() {
  return <BadgeBoard />;
}

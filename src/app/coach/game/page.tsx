import type { Metadata } from "next";
import { TrainingGame } from "@/components/coach/TrainingGame";

export const metadata: Metadata = { title: "Play your coach" };

export default function TrainingPage() {
  return <TrainingGame />;
}

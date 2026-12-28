import type { Metadata } from "next";
import { TodayRoom } from "@/components/coach/TodayRoom";

export const metadata: Metadata = { title: "Today's challenge" };

export default function TodayPage() {
  return <TodayRoom />;
}

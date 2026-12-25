import type { Metadata } from "next";
import { CoachRoom } from "@/components/coach/CoachRoom";

export const metadata: Metadata = { title: "Coach" };

export default function CoachPage() {
  return <CoachRoom />;
}

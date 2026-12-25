import type { Metadata } from "next";
import { OpeningRoom } from "@/components/coach/OpeningRoom";

export const metadata: Metadata = { title: "Openings" };

export default function OpeningsPage() {
  return <OpeningRoom />;
}

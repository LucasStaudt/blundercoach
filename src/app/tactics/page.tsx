import type { Metadata } from "next";
import { TacticsRoom } from "@/components/tactics/TacticsRoom";

export const metadata: Metadata = {
  title: "Tactics",
  description: "Chess positions where sometimes there's a winning move, and sometimes it's only a ghost.",
};

export default function TacticsPage() {
  return <TacticsRoom />;
}

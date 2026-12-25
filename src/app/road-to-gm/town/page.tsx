import type { Metadata } from "next";
import { RoadGame } from "@/components/town/RoadGame";

export const metadata: Metadata = { title: "The town · Road To GM" };

export default function TownPage() {
  return <RoadGame />;
}

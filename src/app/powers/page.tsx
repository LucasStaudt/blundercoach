import type { Metadata } from "next";
import { PowersGame } from "@/components/powers/PowersGame";

export const metadata: Metadata = { title: "Powers" };

export default function PowersPage() {
  return <PowersGame />;
}

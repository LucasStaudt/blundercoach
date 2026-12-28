import type { Metadata } from "next";
import { Collection } from "@/components/skins/Collection";

export const metadata: Metadata = {
  title: "Piece sets",
  description: "Eight chess piece sets drawn for BlunderCoach. Win them by playing.",
};

export default function PiecesPage() {
  return <Collection />;
}

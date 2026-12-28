import { NewBadge } from "@/components/badges/NewBadge";
import { LevelUp } from "@/components/progress/LevelUp";

/** Os avisos rápidos do topo, um embaixo do outro, para nunca se cobrirem. */
export function Notices() {
  return (
    <div className="pointer-events-none fixed inset-x-4 top-4 z-20 flex flex-col items-center gap-3">
      <LevelUp />
      <NewBadge />
    </div>
  );
}

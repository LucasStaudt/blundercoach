import { readProgress, updateProgress } from "@/components/play/useProgress";
import type { Road } from "@/core/road/road";

export function updateRoad(change: (road: Road, at: number) => Road) {
  updateProgress((progress) => ({ ...progress, road: change(progress.road, Date.now()) }));
  return readProgress().road;
}

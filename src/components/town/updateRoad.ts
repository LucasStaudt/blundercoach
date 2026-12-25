import { updateProgress } from "@/components/play/useProgress";
import type { Road } from "@/core/road/road";

export function updateRoad(change: (road: Road) => Road) {
  updateProgress((progress) => ({ ...progress, road: change(progress.road) }));
}

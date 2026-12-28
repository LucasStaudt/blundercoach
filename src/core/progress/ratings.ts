import type { Mode } from "@/config/navigation";
import { ratingOf } from "../road/road";
import type { Progress } from "./progress";

/** O rating em cada modo, ou null enquanto a pessoa não jogou nele. */
export function ratingsOf({ rating, tactics, coach, elements, road }: Progress): Record<Mode["href"], number | null> {
  return {
    "/play": rating && rating.value,
    "/tactics": tactics.rating && tactics.rating.value,
    "/coach": coach.rating && coach.rating.value,
    "/powers": elements.rating && elements.rating.value,
    "/road-to-gm": road.hero && ratingOf(road),
  };
}

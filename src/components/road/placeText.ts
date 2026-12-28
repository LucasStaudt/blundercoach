import type { Place, Scope } from "@/core/road/rankings";

const WHERE: Record<Scope, string> = {
  city: "in the city",
  region: "in the region",
  country: "in the country",
  world: "in the world",
  galaxy: "in the galaxy",
};

/** "No. 84 in the city". */
export function writePlace({ scope, place }: Place) {
  return `No. ${place} ${WHERE[scope]}`;
}

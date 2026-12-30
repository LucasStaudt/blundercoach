import { bundledRatings } from "./rankings";
import type { EntrantId, Tournament } from "./tournament";
import type { Title } from "./titles";

export type Seed = { name: string; country: string; rating: number; letters?: Title["letters"] };

// Pin the field to one edition so a ranking refresh cannot replace a rival mid-event.
const flags: Record<string,string> = { NOR:"NO", USA:"US", UZB:"UZ", CHN:"CN", FRA:"FR" };
export function seedFor(event: Tournament | undefined, id: EntrantId, country: string): Seed | undefined {
  if (!event || id === "you") return;
  const index = event.entrants.indexOf(id);
  if (index < 0) return;
  const ratings = bundledRatings(country);
  if (event.duels[0] === "decimal") {
    if (id === "victor") return {name:"Victor Knell", country, rating:2610, letters:"GM"};
    const player = ratings.world[index > 1 ? index - 1 : index];
    return { name: player.name, rating: player.rating, letters:"GM", country:flags[player.fed!] };
  }
  // Keep the opening field local. A fixed band per seat prevents a change of
  // opponent when the hero gains or loses rating during the tournament.
  if (event.duels[0] !== "presto" || (id !== "penny" && id !== "vance")) return;
  const target = id === "penny" ? 2190 : 2290;
  const player = ratings.country
    .filter(row => !row.name.startsWith("GM ") && Math.abs(row.rating - target) < 50)
    .sort((a,b) => Math.abs(a.rating - target) - Math.abs(b.rating - target))[0];
  // No suitable archive entry? Keep the story opponent and their own rating.
  if (!player) return;
  const [,title,name] = /^(?:(GM|IM|FM|NM) )?(.+)$/.exec(player.name)!;
  return { name, rating:player.rating, country, letters:title as Title["letters"] };
}

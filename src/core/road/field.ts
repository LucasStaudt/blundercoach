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
    const player = ratings.world[index];
    return { name: player.name, rating: player.rating, letters:"GM", country:flags[player.fed!] };
  }
  if (event.duels[0] !== "presto") return;
  const player = ratings.country[index];
  if (!player) return;
  const [,title,name] = /^(?:(GM|IM|FM|NM) )?(.+)$/.exec(player.name)!;
  return { name, rating:player.rating, country, letters:title as Title["letters"] };
}

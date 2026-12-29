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
  // Reserve the top seeds for the national event. Smaller archives need guest players.
  const regional = event.duels[0] === "speed";
  const start = regional ? Math.max(0, ratings.country.length - 7) : 0;
  const player = ratings.country[start + index];
  if (!player) {
    const guest = ratings.world.filter(row => flags[row.fed!] && flags[row.fed!] !== country)[index];
    return { name: guest.name, rating: guest.rating, country: flags[guest.fed!], letters: "GM" };
  }
  const [,title,name] = /^(?:(GM|IM|FM|NM) )?(.+)$/.exec(player.name)!;
  return { name, rating:player.rating, country, letters:title as Title["letters"] };
}

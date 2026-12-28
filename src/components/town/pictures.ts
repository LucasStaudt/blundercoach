import type { StaticImageData } from "next/image";
import hairMessy from "@/assets/heroes/hair-messy.webp";
import hairSpiky from "@/assets/heroes/hair-spiky.webp";
import hairSwept from "@/assets/heroes/hair-swept.webp";
import hairMohawk from "@/assets/heroes/hair-mohawk.webp";
import hairBuzz from "@/assets/heroes/hair-buzz.webp";
import hairCurls from "@/assets/heroes/hair-curls.webp";
import hairAfro from "@/assets/heroes/hair-afro.webp";
import hairPuffs from "@/assets/heroes/hair-puffs.webp";
import hairLocs from "@/assets/heroes/hair-locs.webp";
import hairBraids from "@/assets/heroes/hair-braids.webp";
import hairPonytail from "@/assets/heroes/hair-ponytail.webp";
import hairBun from "@/assets/heroes/hair-bun.webp";
import hairBob from "@/assets/heroes/hair-bob.webp";
import hairLong from "@/assets/heroes/hair-long.webp";
import hairBeanie from "@/assets/heroes/hair-beanie.webp";
import hairHood from "@/assets/heroes/hair-hood.webp";
import hairHijab from "@/assets/heroes/hair-hijab.webp";
import outfitStreet from "@/assets/heroes/outfit-street.webp";
import outfitPunk from "@/assets/heroes/outfit-punk.webp";
import outfitRoyal from "@/assets/heroes/outfit-royal.webp";
import outfitShadow from "@/assets/heroes/outfit-shadow.webp";
import outfitStar from "@/assets/heroes/outfit-star.webp";
import outfitCadet from "@/assets/heroes/outfit-cadet.webp";
import outfitVarsity from "@/assets/heroes/outfit-varsity.webp";
import outfitCasual from "@/assets/heroes/outfit-casual.webp";
import type { Look } from "@/core/road/looks";

interface Picture {
  image: StaticImageData;
  label: string;
}

export const HAIR_PICTURES: Record<Look["hair"], Picture> = {
  messy: { image: hairMessy, label: "Messy" },
  spiky: { image: hairSpiky, label: "Spiky" },
  swept: { image: hairSwept, label: "Swept to the side" },
  mohawk: { image: hairMohawk, label: "Mohawk" },
  buzz: { image: hairBuzz, label: "Buzz cut" },
  curls: { image: hairCurls, label: "Curls" },
  afro: { image: hairAfro, label: "Afro" },
  puffs: { image: hairPuffs, label: "Two puffs" },
  locs: { image: hairLocs, label: "Locs" },
  braids: { image: hairBraids, label: "Cornrow braids" },
  ponytail: { image: hairPonytail, label: "Ponytail" },
  bun: { image: hairBun, label: "Braided crown" },
  bob: { image: hairBob, label: "Bob with bangs" },
  long: { image: hairLong, label: "Long and loose" },
  beanie: { image: hairBeanie, label: "Beanie" },
  hood: { image: hairHood, label: "Hood" },
  hijab: { image: hairHijab, label: "Headscarf" },
};

export const OUTFIT_PICTURES: Record<Look["outfit"], Picture> = {
  street: { image: outfitStreet, label: "Moss cloak and satchel" },
  punk: { image: outfitPunk, label: "Crimson mantle and leather vest" },
  royal: { image: outfitRoyal, label: "Red coat and cape" },
  shadow: { image: outfitShadow, label: "Dark tunic and long scarf" },
  star: { image: outfitStar, label: "Saffron tunic and plum sash" },
  cadet: { image: outfitCadet, label: "Scout’s jerkin" },
  varsity: { image: outfitVarsity, label: "Guild captain’s cloak" },
  casual: { image: outfitCasual, label: "Scholar’s robes" },
};

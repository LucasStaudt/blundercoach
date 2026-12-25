import type { StaticImageData } from "next/image";
import street from "@/assets/heroes/street.webp";
import punk from "@/assets/heroes/punk.webp";
import royal from "@/assets/heroes/royal.webp";
import shadow from "@/assets/heroes/shadow.webp";
import star from "@/assets/heroes/star.webp";
import cadet from "@/assets/heroes/cadet.webp";
import varsity from "@/assets/heroes/varsity.webp";
import casual from "@/assets/heroes/casual.webp";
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

/** Os retratos da tela de criação. Saem dos mesmos modelos 3D da cidade. */
export const PORTRAITS: Record<Look["outfit"], StaticImageData> = { street, punk, royal, shadow, star, cadet, varsity, casual };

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
  braids: { image: hairBraids, label: "Long braids" },
  ponytail: { image: hairPonytail, label: "Ponytail" },
  bun: { image: hairBun, label: "Top bun" },
  bob: { image: hairBob, label: "Bob with bangs" },
  long: { image: hairLong, label: "Long and loose" },
  beanie: { image: hairBeanie, label: "Beanie" },
  hood: { image: hairHood, label: "Hood" },
  hijab: { image: hairHijab, label: "Headscarf" },
};

export const OUTFIT_PICTURES: Record<Look["outfit"], Picture> = {
  street: { image: outfitStreet, label: "Hoodie and cargo pants" },
  punk: { image: outfitPunk, label: "Studded jacket and checkered pants" },
  royal: { image: outfitRoyal, label: "Red coat and cape" },
  shadow: { image: outfitShadow, label: "Dark tunic and long scarf" },
  star: { image: outfitStar, label: "Golden jacket and flared pants" },
  cadet: { image: outfitCadet, label: "Orange flight suit" },
  varsity: { image: outfitVarsity, label: "Varsity jacket" },
  casual: { image: outfitCasual, label: "Open plaid shirt and backpack" },
};

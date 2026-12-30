/** A aparência do personagem: um elenco pronto, e cada parte dele pode ser trocada. */

const OUTFITS = ["street", "punk", "royal", "shadow", "star", "cadet", "varsity", "casual"] as const;
const HAIRS = [
  "messy", "spiky", "swept", "mohawk", "buzz", "curls", "afro", "puffs", "locs",
  "braids", "ponytail", "bun", "bob", "long", "beanie", "hood", "hijab",
] as const;
const FACES = ["bright", "smirk", "calm", "fierce"] as const;
const EYEWEAR = ["none", "round", "square", "shades", "star", "goggles"] as const;
const DETAILS = ["none", "freckles", "plaster", "hoops", "hearing", "mask"] as const;
const BUILDS = ["slim", "medium", "broad"] as const;

const SKINS = ["#f9dcc4", "#f2c6a0", "#e3ab83", "#d29a68", "#b87a4b", "#94592f", "#74442a", "#553020"] as const;
const HAIR_COLORS = ["#1d1a1c", "#3a2418", "#6e432a", "#b5552a", "#9a3324", "#e0b050", "#efe0b4", "#aeb4b3", "#e0452b", "#2fa877", "#3f7fc4"] as const;
const EYE_COLORS = ["#4a2f1c", "#8a5a2b", "#e08a2c", "#3f9d70", "#4a86c0", "#76838a"] as const;
/** A cor do que é de pano na cabeça: gorro, capuz, lenço, máscara e elástico. */
const ACCENTS = ["#e0452b", "#f2b632", "#2fa877", "#263a5e", "#1b2421", "#f4ecd8"] as const;

export interface Look {
  outfit: (typeof OUTFITS)[number];
  hair: (typeof HAIRS)[number];
  face: (typeof FACES)[number];
  eyewear: (typeof EYEWEAR)[number];
  detail: (typeof DETAILS)[number];
  build: (typeof BUILDS)[number];
  skin: (typeof SKINS)[number];
  hairColor: (typeof HAIR_COLORS)[number] | "#8951ba";
  eyeColor: (typeof EYE_COLORS)[number];
  accent: (typeof ACCENTS)[number];
}

/** O que cada parte da aparência aceita. */
export const CHOICES: { readonly [Part in keyof Look]: readonly Look[Part][] } = {
  outfit: OUTFITS,
  hair: HAIRS,
  face: FACES,
  eyewear: EYEWEAR,
  detail: DETAILS,
  build: BUILDS,
  skin: SKINS,
  hairColor: HAIR_COLORS,
  eyeColor: EYE_COLORS,
  accent: ACCENTS,
};
const PARTS = Object.keys(CHOICES) as (keyof Look)[];

export interface Character {
  id: Look["outfit"];
  title: string;
  line: string;
  look: Look;
}

/** O elenco. Cada um é dono de uma roupa, e o id é o da roupa. */
export const CHARACTERS: readonly Character[] = [
  {
    id: "street", title: "The Local", line: "Never lost a game on a park bench.",
    look: { outfit: "street", hair: "messy", face: "smirk", eyewear: "none", detail: "none", build: "medium", skin: "#e3ab83", hairColor: "#6e432a", eyeColor: "#8a5a2b", accent: "#2fa877" },
  },
  {
    id: "punk", title: "The Rebel", line: "Pushes the wrong pawn on purpose.",
    look: { outfit: "punk", hair: "swept", face: "smirk", eyewear: "none", detail: "none", build: "slim", skin: "#f2c6a0", hairColor: "#9a3324", eyeColor: "#3f9d70", accent: "#e0452b" },
  },
  {
    id: "royal", title: "The Heir", line: "Takes castling very seriously.",
    look: { outfit: "royal", hair: "bun", face: "smirk", eyewear: "none", detail: "none", build: "medium", skin: "#f9dcc4", hairColor: "#e0b050", eyeColor: "#4a86c0", accent: "#f2b632" },
  },
  {
    id: "shadow", title: "The Shadow", line: "You'll see the fork too late.",
    look: { outfit: "shadow", hair: "spiky", face: "smirk", eyewear: "none", detail: "none", build: "medium", skin: "#e3ab83", hairColor: "#1d1a1c", eyeColor: "#e08a2c", accent: "#e0452b" },
  },
  {
    id: "star", title: "The Superstar", line: "Every checkmate deserves a pose.",
    look: { outfit: "star", hair: "afro", face: "smirk", eyewear: "none", detail: "none", build: "medium", skin: "#b87a4b", hairColor: "#3a2418", eyeColor: "#8a5a2b", accent: "#f2b632" },
  },
  {
    id: "cadet", title: "The Cadet", line: "Thinks ten moves ahead, and upwards.",
    look: { outfit: "cadet", hair: "ponytail", face: "smirk", eyewear: "none", detail: "none", build: "medium", skin: "#d29a68", hairColor: "#b5552a", eyeColor: "#3f9d70", accent: "#2fa877" },
  },
  {
    id: "varsity", title: "The Captain", line: "Leaves no pawn behind.",
    look: { outfit: "varsity", hair: "braids", face: "smirk", eyewear: "none", detail: "none", build: "broad", skin: "#94592f", hairColor: "#1d1a1c", eyeColor: "#8a5a2b", accent: "#2fa877" },
  },
  {
    id: "casual", title: "The Daydreamer", line: "Forgot the clock. Won anyway.",
    look: { outfit: "casual", hair: "curls", face: "smirk", eyewear: "round", detail: "none", build: "medium", skin: "#f2c6a0", hairColor: "#b5552a", eyeColor: "#4a86c0", accent: "#263a5e" },
  },
];

/** As quatro aparências da primeira versão. Quem já tinha uma continua com o mesmo cabelo, pele e óculos. */
const OLD_LOOKS: Readonly<Record<string, Look>> = {
  messy: { outfit: "casual", hair: "messy", face: "bright", eyewear: "round", detail: "none", build: "medium", skin: "#e3ab83", hairColor: "#6e432a", eyeColor: "#4a2f1c", accent: "#2fa877" },
  puffs: { outfit: "varsity", hair: "puffs", face: "bright", eyewear: "none", detail: "none", build: "medium", skin: "#94592f", hairColor: "#1d1a1c", eyeColor: "#4a2f1c", accent: "#f2b632" },
  bun: { outfit: "casual", hair: "bun", face: "bright", eyewear: "round", detail: "none", build: "medium", skin: "#f2c6a0", hairColor: "#b5552a", eyeColor: "#4a2f1c", accent: "#e0452b" },
  neat: { outfit: "varsity", hair: "swept", face: "smirk", eyewear: "none", detail: "none", build: "medium", skin: "#d29a68", hairColor: "#1d1a1c", eyeColor: "#4a2f1c", accent: "#2fa877" },
};

/** O elenco até 27 de dezembro de 2026. Quem escolheu um desses, sem mudar nada, continua com o desenho do mesmo personagem. */
const FIRST_CAST: readonly Look[] = [
  { outfit: "street", hair: "beanie", face: "calm", eyewear: "none", detail: "hoops", build: "medium", skin: "#b87a4b", hairColor: "#1d1a1c", eyeColor: "#4a2f1c", accent: "#e0452b" },
  { outfit: "punk", hair: "mohawk", face: "fierce", eyewear: "none", detail: "plaster", build: "slim", skin: "#f9dcc4", hairColor: "#e0452b", eyeColor: "#3f9d70", accent: "#e0452b" },
  { outfit: "royal", hair: "long", face: "smirk", eyewear: "none", detail: "none", build: "medium", skin: "#f2c6a0", hairColor: "#efe0b4", eyeColor: "#4a86c0", accent: "#f2b632" },
  { outfit: "shadow", hair: "spiky", face: "fierce", eyewear: "none", detail: "mask", build: "medium", skin: "#e3ab83", hairColor: "#1d1a1c", eyeColor: "#e08a2c", accent: "#e0452b" },
  { outfit: "star", hair: "afro", face: "smirk", eyewear: "star", detail: "none", build: "medium", skin: "#94592f", hairColor: "#3a2418", eyeColor: "#4a2f1c", accent: "#f2b632" },
  { outfit: "cadet", hair: "ponytail", face: "bright", eyewear: "goggles", detail: "none", build: "medium", skin: "#d29a68", hairColor: "#6e432a", eyeColor: "#3f9d70", accent: "#263a5e" },
  { outfit: "varsity", hair: "braids", face: "smirk", eyewear: "none", detail: "none", build: "broad", skin: "#74442a", hairColor: "#1d1a1c", eyeColor: "#8a5a2b", accent: "#f2b632" },
  { outfit: "casual", hair: "curls", face: "bright", eyewear: "round", detail: "freckles", build: "medium", skin: "#f9dcc4", hairColor: "#b5552a", eyeColor: "#4a86c0", accent: "#2fa877" },
];

/** Lê a aparência salva. Uma parte desconhecida volta para a do personagem daquela roupa. */
export function parseLook(saved: unknown): Look | null {
  if (typeof saved === "string") return Object.hasOwn(OLD_LOOKS, saved) ? OLD_LOOKS[saved] : null;
  const parts = (saved ?? {}) as Partial<Record<keyof Look, unknown>>;
  const owner = CHARACTERS.find(({ id }) => id === parts.outfit);
  if (!owner) return null;
  const known = PARTS.filter((part) => (CHOICES[part] as readonly unknown[]).includes(parts[part]));
  const look: Look = { ...owner.look, ...Object.fromEntries(known.map((part) => [part, parts[part]])) };
  // O porte não muda o desenho, só a largura.
  const { build } = look;
  return FIRST_CAST.some((first) => sameLook({ ...first, build }, look)) ? { ...owner.look, build } : look;
}

export function sameLook(a: Look, b: Look) {
  return PARTS.every((part) => a[part] === b[part]);
}

/** Uma mistura qualquer. `random` devolve de 0 a 1, como Math.random. */
export function randomLook(random: () => number): Look {
  const entries = PARTS.map((part) => {
    const options = CHOICES[part];
    return [part, options[Math.floor(random() * options.length)]];
  });
  return Object.fromEntries(entries) as Look;
}

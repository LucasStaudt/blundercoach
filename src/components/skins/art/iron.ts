import { fill, line, oval, shape, type PieceArt } from "./layers";

const gorget = (w: number) => [
  shape(`M${50 - w} 90L${50 - w + 5} 77H${50 + w - 5}L${50 + w} 90z`, "shade"),
  fill(`${oval(50 - w + 9, 84, 2.2)}${oval(50 + w - 9, 84, 2.2)}`),
];

/** Elmos de uma guarda real. Os olhos ficam no escuro. */
export const IRON: PieceArt = {
  white: { body: "#ffffff", shade: "#d3dfd9", deep: "#9fb5ab", line: "#0b1f19", accent: "#ff5b3a", glow: "#0b1f19" },
  black: { body: "#1b332b", shade: "#0b1f19", deep: "#3f6155", line: "#ffffff", accent: "#ffc24b", glow: "#ffc24b" },
  pieces: {
    p: [
      ...gorget(25),
      shape("M31 78V52C31 40 39 33 50 33S69 40 69 52V78C60 83 40 83 31 78z"),
      fill("M56 37C64 40 66 46 66 53V77L58 79z", "deep"),
      shape("M20 58C24 50 36 47 50 47S76 50 80 58C70 62 60 63 50 63S30 62 20 58z", "shade"),
      fill("M36 68H64V73H36z", "glow"),
      shape(oval(50, 31, 5), "accent", 3.4),
    ],
    n: [
      shape("M44 14C54 -1 76 4 88 24C96 38 95 56 90 68C86 60 82 58 78 58z", "accent"),
      line("M60 13C72 18 80 30 82 46M54 18C68 24 76 36 78 52", 2.6),
      shape("M24 90C24 72 38 66 43 54C36 54 32 56 28 60C23 66 13 64 11 57C10 50 16 44 21 36C24 30 27 26 33 22L33 7L45 17C68 18 82 38 82 62C82 74 80 82 80 90z"),
      shape("M33 22L45 17L48 27L36 45L20 63C15 64 11 61 11 57C10 50 16 44 21 36C24 30 27 26 33 22z", "shade", 3.4),
      fill("M30 38L39 31L38 39z", "glow"),
      fill(oval(18, 55, 2.2)),
      line("M46 62C56 58 70 60 81 66M38 74C50 69 66 71 81 78", 3),
      fill("M24 90C24 86 25 83 27 80H80V90z", "shade"),
      line("M27 80C44 78 64 78 80 80", 3),
      line("M24 90C24 72 38 66 43 54M82 62C82 74 80 82 80 90H24", 4),
    ],
    b: [
      ...gorget(29),
      shape("M50 12C66 26 74 44 71 66C70 76 60 82 50 86C40 82 30 76 29 66C26 44 34 26 50 12z"),
      fill("M52 16C65 28 71 46 69 65C68 74 60 79 52 83z", "deep"),
      line("M50 14V84", 3),
      line("M61 26L46 43", 6),
      fill("M33 50L47 55V61L33 57zM67 50L53 55V61L67 57z", "glow"),
      fill(`${oval(40, 68, 2)}${oval(44, 74, 2)}${oval(60, 68, 2)}${oval(56, 74, 2)}`),
      shape(oval(50, 9, 5.5), "accent", 3.4),
    ],
    r: [
      ...gorget(33),
      shape("M25 34H75V74C66 82 34 82 25 74z"),
      fill("M58 36H73V73C69 77 64 78 58 79z", "deep"),
      shape("M19 11H33V20H43V11H57V20H67V11H81V34H19z", "shade"),
      fill("M31 45H69V52H31z", "glow"),
      line("M50 35V78", 3.4),
      fill(`${oval(35, 60, 2)}${oval(42, 60, 2)}${oval(35, 67, 2)}${oval(42, 67, 2)}${oval(58, 60, 2)}${oval(65, 60, 2)}${oval(58, 67, 2)}${oval(65, 67, 2)}`),
    ],
    q: [
      ...gorget(32),
      shape("M29 40H71V66C69 76 60 83 50 87C40 83 31 76 29 66z"),
      fill("M54 42H69V66C67 74 61 80 54 83z", "deep"),
      shape("M29 48C18 50 11 45 7 36C16 38 22 36 29 32zM71 48C82 50 89 45 93 36C84 38 78 36 71 32z", "accent", 3.4),
      shape("M26 42L17 13L33 26L39 7L50 25L61 7L67 26L83 13L74 42C60 37 40 37 26 42z", "shade"),
      ...[[17, 12], [39, 7], [61, 7], [83, 12]].map(([x, y]) => shape(oval(x, y, 4.6), "accent", 3)),
      fill("M34 53C40 50 45 53 47 58C41 60 36 58 34 53zM66 53C60 50 55 53 53 58C59 60 64 58 66 53z", "glow"),
      line("M50 60V84", 3),
    ],
    k: [
      shape("M14 90C16 72 26 68 34 66H66C74 68 84 72 86 90z", "accent"),
      shape("M28 44H72V70C68 79 60 84 50 88C40 84 32 79 28 70z"),
      fill("M56 46H70V69C67 76 62 80 56 83z", "deep"),
      shape("M45 2H55V9H62V18H55V26H45V18H38V9H45z", "accent", 3.6),
      shape("M24 45L18 22C32 21 42 24 50 32C58 24 68 21 82 22L76 45C60 40 40 40 24 45z", "shade"),
      fill("M31 54H46L45 61H33zM69 54H54L55 61H67z", "glow"),
      line("M50 50V86M36 70L44 72M37 76L44 78M64 70L56 72M63 76L56 78", 3),
    ],
  },
};

import { fill, line, oval, shape, type Layer, type PieceArt } from "./layers";

/** Cabeça de gato de frente, com as orelhas `ear` acima dela. */
function head(x: number, y: number, rx: number, ry: number, ear: number): Layer[] {
  const top = y - ry - ear;
  const ears = [-1, 1].map((side) =>
    fill(
      `M${x + side * rx * 0.78} ${top + ear * 0.55}L${x + side * rx * 0.8} ${y - ry * 0.62}L${x + side * rx * 0.46} ${y - ry * 0.86}z`,
      "accent",
    ),
  );
  return [
    shape(
      `M${x - rx} ${y - ry * 0.1}L${x - rx * 0.88} ${top}L${x - rx * 0.3} ${y - ry * 0.95}Q${x} ${y - ry * 1.04} ${x + rx * 0.3} ${y - ry * 0.95}L${x + rx * 0.88} ${top}L${x + rx} ${y - ry * 0.1}C${x + rx * 1.12} ${y + ry * 0.7} ${x + rx * 0.55} ${y + ry} ${x} ${y + ry}C${x - rx * 0.55} ${y + ry} ${x - rx * 1.12} ${y + ry * 0.7} ${x - rx} ${y - ry * 0.1}z`,
    ),
    ...ears,
  ];
}

type Mood = "wide" | "sleepy" | "sly" | "lashes";

function face(x: number, y: number, s: number, mood: Mood): Layer[] {
  const eyes = [-1, 1].flatMap((side): Layer[] => {
    const ex = x + side * 10 * s;
    if (mood === "sleepy") return [line(`M${ex - 5 * s} ${y}q${5 * s} ${5 * s} ${10 * s} 0`, 3.4, "glow")];
    if (mood === "sly") {
      return [fill(`M${ex - 6 * s} ${y - 4 * s}h${12 * s}q${-1 * s} ${9 * s} ${-6 * s} ${9 * s}t${-6 * s} ${-9 * s}z`, "glow")];
    }
    const eye = fill(oval(ex, y, 4.6 * s, 6 * s), "glow");
    return mood === "lashes"
      ? [eye, line(`M${ex + side * 3 * s} ${y - 5 * s}l${side * 5 * s} ${-4 * s}M${ex + side * 5 * s} ${y - 1 * s}l${side * 5 * s} ${-2 * s}`, 2.4)]
      : [eye];
  });
  return [
    ...eyes,
    fill(`M${x - 3.4 * s} ${y + 6 * s}h${6.8 * s}l${-3.4 * s} ${4 * s}z`, "accent"),
    line(`M${x - 6 * s} ${y + 11 * s}q${3 * s} ${3.6 * s} ${6 * s} ${-0.6 * s}q${3 * s} ${4.2 * s} ${6 * s} ${0.6 * s}`, 2.4),
  ];
}

const whiskers = (x: number, y: number, rx: number) =>
  line(`M${x - rx + 5} ${y}l-13 -3M${x - rx + 5} ${y + 6}l-12 3M${x + rx - 5} ${y}l13 -3M${x + rx - 5} ${y + 6}l12 3`, 2.2);

const seat = (w: number, top: number) =>
  shape(`M${50 - w} 90C${50 - w - 3} ${top + 10} ${50 - w * 0.6} ${top} 50 ${top}C${50 + w * 0.6} ${top} ${50 + w + 3} ${top + 10} ${50 + w} 90z`);
const paws = (w: number) => line(`M${50 - w} 90v-8M${50 + w} 90v-8`, 2.6);

/** Gatos que levam o xadrez a sério, menos o peão. */
export const KITTIES: PieceArt = {
  white: { body: "#ffffff", shade: "#dfeee4", deep: "#a9c9b6", line: "#0b1f19", accent: "#ff7a5c", glow: "#0b1f19" },
  black: { body: "#0b1f19", shade: "#1d3b32", deep: "#35594d", line: "#ffffff", accent: "#ff7a5c", glow: "#ffc24b" },
  pieces: {
    p: [
      line("M66 86C84 88 88 74 80 66", 11),
      line("M66 86C84 88 88 74 80 66", 4.5, "body"),
      seat(19, 60),
      paws(6),
      ...head(50, 51, 24, 18, 13),
      ...face(50, 50, 1, "wide"),
    ],
    n: [
      shape("M22 90C22 72 34 66 38 54C32 55 28 55 25 59C21 64 13 63 11 57C9 50 15 43 20 36C23 30 26 25 33 21L33 7L45 15C70 14 88 34 88 62C88 74 86 82 86 90z"),
      shape("M46 15C52 6 60 8 60 15C68 11 75 17 72 23C81 23 86 31 81 37C89 40 91 50 85 54L77 56C76 38 64 22 46 15z", "accent", 3.4),
      fill(oval(36, 33, 4, 5), "glow"),
      line("M15 55q5 1 7 -4", 2.6),
      ...head(58, 71, 20, 15, 8),
      ...face(58, 70, 0.84, "sleepy"),
    ],
    b: [
      seat(22, 68),
      line("M38 74L50 86L62 74", 3.4, "accent"),
      ...head(50, 60, 27, 18, 9),
      shape("M50 5C64 17 70 30 67 43C57 48 43 48 33 43C30 30 36 17 50 5z", "shade"),
      line("M59 16L47 31", 5),
      ...face(50, 59, 1, "sleepy"),
    ],
    r: [
      ...head(50, 38, 27, 21, 12),
      ...face(50, 35, 1.1, "sly"),
      shape("M17 50H31V58H43V50H57V58H69V50H83V68L77 72V90H23V72L17 68z"),
      line("M23 72H77", 3),
      fill("M44 90V83a6 6 0 0 1 12 0V90z"),
      shape(oval(37, 55, 6.5, 5), "body", 3),
      shape(oval(63, 55, 6.5, 5), "body", 3),
    ],
    q: [
      shape("M20 90C18 78 26 70 34 68H66C74 70 82 78 80 90z"),
      shape("M27 72L33 82L39 73L45 84L50 74L55 84L61 73L67 82L73 72C66 64 34 64 27 72z", "accent", 3),
      ...head(50, 55, 29, 19, 6),
      shape("M25 41L17 14L33 27L38 8L50 25L62 8L67 27L83 14L75 41C60 35 40 35 25 41z", "shade"),
      ...[[17, 13], [38, 8], [62, 8], [83, 13]].map(([x, y]) => shape(oval(x, y, 4.6), "accent", 3)),
      ...face(50, 55, 1.05, "lashes"),
    ],
    k: [
      shape("M15 90C13 76 24 68 34 66H66C76 68 87 76 85 90z", "accent"),
      shape("M24 73C36 63 64 63 76 73L70 83C58 76 42 76 30 83z", "body", 3.4),
      fill(`${oval(36, 74, 1.8, 2.6)}${oval(50, 71, 1.8, 2.6)}${oval(64, 74, 1.8, 2.6)}`),
      ...head(50, 55, 30, 18, 5),
      shape("M46 3H54V9H60V17H54V24H46V17H40V9H46z", "accent", 3.6),
      shape("M25 42L22 23C32 23 40 25 50 32C60 25 68 23 78 23L75 42C60 37 40 37 25 42z", "shade"),
      ...face(50, 53, 1.05, "sly"),
      whiskers(50, 61, 30),
    ],
  },
};

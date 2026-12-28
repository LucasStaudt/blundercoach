import { fill, oval, type Layer, type PieceArt } from "./layers";

/** Um risco de pena: fino nas pontas e grosso no meio. */
function nib(x1: number, y1: number, x2: number, y2: number, width = 2.4, bend = 0) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const [nx, ny] = [-(y2 - y1) / length, (x2 - x1) / length];
  const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
  const at = (offset: number) => `${(mx + nx * offset).toFixed(1)} ${(my + ny * offset).toFixed(1)}`;
  return `M${x1} ${y1}Q${at(bend + width)} ${x2} ${y2}Q${at(bend - width)} ${x1} ${y1}z`;
}

/** Vários riscos paralelos, cada um um pouco menor que o anterior. */
function hatch(count: number, from: readonly [number, number, number, number], step: readonly [number, number], shrink = 0, bend = 0) {
  return Array.from({ length: count }, (_, i) => {
    const [x1, y1, x2, y2] = from;
    return nib(x1 + step[0] * i + shrink * i, y1 + step[1] * i, x2 + step[0] * i, y2 + step[1] * i, 1.9, bend);
  }).join("");
}

/** A mancha de tinta por baixo e o papel um pouco deslocado: o contorno sai grosso de um lado e fino do outro. */
function plate(silhouette: string, strokes: string): Layer[] {
  return [
    { d: silhouette, fill: "line", stroke: "shade", width: 9 },
    { d: silhouette, fill: "line", stroke: "line", width: 5 },
    { d: silhouette, fill: "body", shift: [-1.3, -1.1] },
    fill(strokes, "accent"),
  ];
}

const FOOT = "M22 90C20 83 26 79 32 78C40 76 60 76 68 78C74 79 80 83 78 90C62 92 38 92 22 90z";
const footLines = nib(27, 83, 73, 83, 1.8, 2) + hatch(5, [76, 88, 71, 81], [-5, 0.6]);

/** Gravuras a bico de pena, saídas do mesmo livro que as lendas. */
export const INK: PieceArt = {
  white: { body: "#fffdf4", shade: "#fffdf4", deep: "#0b1f19", line: "#0b1f19", accent: "#0b1f19", glow: "#0b1f19" },
  black: { body: "#0b1f19", shade: "#fffdf4", deep: "#fffdf4", line: "#0b1f19", accent: "#fffdf4", glow: "#fffdf4" },
  pieces: {
    p: plate(
      `${FOOT}M35 80C43 72 44 64 43 56H57C56 64 57 72 65 80zM33 57C35 51 65 51 67 57C64 60 36 60 33 57z${oval(50, 41, 14, 13.5)}`,
      hatch(5, [62, 38, 53, 50], [-0.6, 2], 0.5, 2) + nib(39, 42, 45, 31, 2, -3) + nib(35, 57, 65, 57, 1.6, 1) +
        hatch(4, [59, 63, 52, 63], [0.6, 4]) + footLines,
    ),
    n: plate(
      `${FOOT}M30 80C32 66 44 62 47 49C40 48 36 53 32 58C28 64 22 64 19 61C15 63 11 58 13 53C15 47 20 43 23 36C24 29 29 23 35 20C33 14 33 10 35 5C40 9 43 13 45 17C66 16 81 33 80 56C79 67 75 74 72 80z`,
      nib(47, 19, 74, 48, 3, -7) + nib(49, 26, 70, 56, 3, -6) + nib(50, 34, 66, 64, 2.6, -5) + nib(51, 42, 62, 70, 2.4, -4) +
        hatch(5, [77, 50, 67, 46], [-0.4, 6]) + nib(28, 36, 39, 32, 3.4, -2) + oval(34, 36.5, 2.8) +
        nib(17, 56, 24, 57, 2) + oval(18.5, 51.5, 1.5) + nib(38, 44, 47, 49, 2.6, 2) + nib(37, 12, 39, 20, 2) + footLines,
    ),
    b: plate(
      `${FOOT}M34 80C42 73 43 67 42 60H58C57 67 58 73 66 80zM30 61C32 54 68 54 70 61C67 65 33 65 30 61zM50 14C62 22 69 34 67 44C65 53 58 56 50 56S35 53 33 44C31 34 38 22 50 14z${oval(50, 10, 5, 5.4)}`,
      nib(62, 23, 48, 39, 5) + hatch(5, [65, 41, 55, 52], [-1.6, 1.4], 0, 2) + nib(38, 44, 45, 23, 2.4, -4) +
        nib(33, 60, 67, 60, 1.8, 1) + hatch(4, [60, 67, 53, 67], [0.8, 3.6]) + footLines,
    ),
    r: plate(
      `${FOOT}M29 80C35 70 36 58 35 42H65C64 58 65 70 71 80zM24 14C28 13 33 13 36 14V22H43V13C47 12 53 12 57 13V22H64V14C67 13 72 13 76 14L74 34C73 40 69 43 65 44H35C31 43 27 40 26 34z`,
      nib(28, 31, 72, 31, 2.2, 1.5) + nib(35, 44, 65, 44, 1.8, 1) + hatch(7, [64, 48, 55, 48], [0.4, 4.4]) + nib(42, 50, 40, 72, 2.2) +
        hatch(5, [73, 33, 66, 40], [-4.6, 0.6]) + "M46 78C45 66 47 62 50 62S55 66 54 78z" + footLines,
    ),
    q: plate(
      `${FOOT}M33 80C41 74 40 66 35 58H65C60 66 59 74 67 80zM28 58C30 53 70 53 72 58C70 63 30 63 28 58zM31 55L14 22L33 38L36 13L50 35L64 13L67 38L86 22L69 55z${oval(13, 19, 4.6)}${oval(35, 10, 4.8)}${oval(65, 10, 4.8)}${oval(87, 19, 4.6)}`,
      nib(31, 57, 69, 57, 2, 1) + hatch(7, [76, 38, 66, 53], [-5.2, 0.6]) + nib(20, 30, 32, 52, 2) + nib(37, 22, 39, 50, 2) + nib(50, 40, 50, 52, 2) +
        hatch(4, [60, 66, 52, 66], [0.4, 3.8]) + footLines,
    ),
    k: plate(
      `${FOOT}M32 80C40 74 39 68 33 62H67C61 68 60 74 68 80zM27 62C29 57 71 57 73 62C71 67 29 67 27 62zM30 59C26 48 14 46 15 33C16 21 40 20 50 34C60 20 84 21 85 33C86 46 74 48 70 59zM46 30L47 20L38 21V12L47 13L46 3H54L53 13L62 12V21L53 20L54 30z`,
      nib(50, 34, 50, 57, 2.6) + nib(22, 35, 44, 55, 2.6, 7) + nib(78, 35, 56, 55, 2.6, -7) + nib(30, 61, 70, 61, 2, 1) +
        hatch(6, [82, 32, 72, 44], [-3.4, 2.4], 0, 1) + nib(20, 38, 27, 27, 2, -3) + hatch(3, [61, 70, 53, 70], [0.4, 3.4]) +
        footLines,
    ),
  },
};

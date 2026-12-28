import { fill, line, oval, shape, type Layer, type PieceArt } from "./layers";

/** A barra ondulada do lençol, da direita para a esquerda, terminando em `left`. */
function hem(left: number, right: number, waves: number) {
  const step = (right - left) / waves;
  return Array.from({ length: waves }, (_, i) => {
    const x = right - i * step;
    return `C${x - step * 0.1} 94 ${x - step * 0.4} 94 ${x - step * 0.5} 87C${x - step * 0.6} 80 ${x - step * 0.9} 80 ${x - step} 87`;
  }).join("");
}

const eyes = (x: number, y: number, gap: number, rx = 4.6, ry = 7) =>
  fill(`${oval(x - gap, y, rx, ry)}${oval(x + gap, y, rx, ry)}`, "glow");
const mouth = (x: number, y: number, rx: number, ry: number) => fill(oval(x, y, rx, ry), "glow");
const cheeks = (x: number, y: number, gap: number) => fill(`${oval(x - gap, y, 4.5, 2.8)}${oval(x + gap, y, 4.5, 2.8)}`, "accent");
const folds = (d: string): Layer => line(d, 2.6, "deep");

/** Peças comuns escondidas debaixo de um lençol. */
export const GHOSTS: PieceArt = {
  white: { body: "#ffffff", shade: "#d9efe2", deep: "#9cc5b0", line: "#0b1f19", accent: "#ffb3a3", glow: "#0b1f19" },
  black: { body: "#0b1f19", shade: "#1d3b32", deep: "#45705f", line: "#ffffff", accent: "#ff5b3a", glow: "#ffffff" },
  pieces: {
    p: [
      shape(`M30 60C30 42 38 33 50 33S70 42 70 60C70 70 74 78 76 87${hem(24, 76, 3)}C26 78 30 70 30 60z`),
      folds("M35 70L32 80M65 70L68 80"),
      eyes(50, 55, 8),
      cheeks(50, 65, 15),
      mouth(50, 68, 3.4, 4.4),
    ],
    n: [
      shape(`M42 54C36 54 32 56 28 61C23 67 13 65 11 57C10 49 17 43 22 35C25 29 28 25 34 21L31 6L47 15C72 14 84 34 84 58C84 70 88 78 91 87${hem(23, 91, 4)}C25 72 38 66 42 54z`),
      folds("M58 20C71 28 76 42 75 58M50 66L43 80M66 68L66 80"),
      fill(oval(37, 35, 5, 7), "glow"),
      fill(oval(54, 34, 3.6, 5.4), "glow"),
      fill(oval(20, 54, 2.4, 3), "glow"),
      cheeks(34, 47, 4),
    ],
    b: [
      shape(`M50 5C56 5 57 11 54 14C66 24 72 38 72 52C72 66 78 78 80 87${hem(20, 80, 3)}C22 78 28 66 28 52C28 38 34 24 46 14C43 11 44 5 50 5z`),
      line("M63 25L51 39", 5.5),
      folds("M34 66L29 80M66 66L71 80M50 78L50 84"),
      eyes(50, 53, 9, 5, 6.4),
      line("M43 67q7 -6 14 0", 3.4, "glow"),
      line("M36 44l8 2M64 44l-8 2", 3, "glow"),
    ],
    r: [
      shape(`M22 16Q29 12 35 16L37 25H43L45 16Q50 12 55 16L57 25H63L65 16Q71 12 78 16L76 40C75 56 81 74 84 87${hem(16, 84, 4)}C19 74 25 56 24 40z`),
      folds("M29 34L30 52M71 34L70 52M27 70L23 80M73 70L77 80"),
      eyes(50, 47, 11, 5.4, 7),
      line("M41 65H59", 4, "glow"),
      line("M46 65v5M54 65v5", 3, "glow"),
    ],
    q: [
      shape(`M12 17C10 11 18 8 20 14L32 33L33 11C32 4 41 4 41 10L50 30L59 10C59 4 68 4 67 11L68 33L80 14C82 8 90 11 88 17L77 48C74 62 82 76 86 87${hem(14, 86, 4)}C18 76 26 62 23 48z`),
      folds("M33 36L36 44M67 36L64 44M29 68L23 80M71 68L77 80M50 76V84"),
      eyes(50, 53, 10, 4.8, 7),
      line("M35 45l-5 -3M65 45l5 -3", 3, "glow"),
      cheeks(50, 63, 18),
      mouth(50, 67, 5, 3.4),
    ],
    k: [
      shape(`M45 4Q50 1 55 4L54 12L62 11Q65 16 62 21L54 20V28C64 21 82 24 82 40C82 50 76 56 77 66C78 74 85 80 87 87${hem(13, 87, 5)}C15 80 22 74 23 66C24 56 18 50 18 40C18 24 36 21 46 28V20L38 21Q35 16 38 11L46 12z`),
      folds("M50 32V40M31 70L26 80M69 70L74 80"),
      eyes(50, 50, 11, 5.4, 7.4),
      line("M33 39l11 4M67 39l-11 4", 3.6, "glow"),
      mouth(50, 68, 8, 5.6),
      fill("M45 63.4h4v4h-4zM51 63.4h4v4h-4z", "body"),
    ],
  },
};

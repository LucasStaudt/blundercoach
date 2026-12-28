import { type Layer, type PieceArt, type Tone } from "./layers";

type Facet = readonly [points: string, tone: Tone];

/** Uma dobradura: as faces de papel e, por baixo, o contorno de todas elas juntas. */
function fold(...facets: Facet[]): Layer[] {
  const paths = facets.map(([points]) => `M${points}z`);
  return [
    { d: paths.join(""), fill: "line", stroke: "line", width: 7 },
    ...facets.map(([, fill], index): Layer => ({ d: paths[index], fill, stroke: fill, width: 0.8 })),
  ];
}

/** Papel dobrado. Cada face pega a luz de um jeito. */
export const ORIGAMI: PieceArt = {
  white: { body: "#ffffff", shade: "#d5e8dd", deep: "#a3c4b2", line: "#0b1f19", accent: "#ff7a5c", glow: "#e2502f" },
  black: { body: "#31574b", shade: "#1a382f", deep: "#0b1f19", line: "#ffffff", accent: "#ffc24b", glow: "#d99a26" },
  pieces: {
    p: fold(
      ["50 32 34 44 50 52", "body"], ["50 32 66 44 50 52", "shade"],
      ["34 44 38 60 50 52", "shade"], ["66 44 62 60 50 52", "deep"],
      ["38 60 50 52 62 60 50 66", "body"],
      ["50 66 38 60 24 88", "body"], ["50 66 24 88 50 88", "shade"],
      ["50 66 62 60 76 88", "deep"], ["50 66 76 88 50 88", "accent"],
    ),
    n: fold(
      ["38 8 36 26 50 22", "accent"],
      ["50 22 36 26 34 44", "body"], ["36 26 10 54 34 44", "shade"], ["10 54 17 65 34 44", "deep"],
      ["50 22 34 44 50 52", "shade"], ["50 22 76 32 50 52", "body"],
      ["76 32 86 58 50 52", "deep"],
      ["50 52 34 68 60 72", "body"], ["50 52 86 58 60 72", "shade"],
      ["34 68 24 88 60 72", "shade"], ["24 88 60 72 82 88", "body"], ["86 58 60 72 82 88", "deep"],
      ["50 22 56 10 76 32", "accent"], ["76 32 82 24 86 58", "glow"],
    ),
    b: fold(
      ["50 6 32 30 50 40", "body"], ["50 6 62 20 50 40", "shade"], ["67 27 70 34 54 46", "deep"],
      ["32 30 30 46 50 40", "shade"], ["30 46 50 40 50 62", "body"],
      ["54 46 70 34 70 46 50 62", "shade"], ["50 40 54 46 50 62", "deep"],
      ["30 46 38 62 50 62", "deep"], ["70 46 62 62 50 62", "deep"],
      ["38 62 50 62 22 88", "body"], ["50 62 22 88 50 88", "shade"],
      ["62 62 50 62 78 88", "deep"], ["50 62 78 88 50 88", "accent"],
    ),
    r: fold(
      ["18 12 34 12 34 24 18 34", "body"], ["42 12 58 12 58 24 42 24", "body"], ["66 12 82 12 82 34 66 24", "shade"],
      ["18 34 34 24 50 24 50 42", "shade"], ["50 24 66 24 82 34 50 42", "deep"],
      ["18 34 30 42 50 42", "accent"], ["82 34 70 42 50 42", "glow"],
      ["30 42 50 42 26 74", "body"], ["50 42 26 74 50 74", "shade"],
      ["70 42 50 42 74 74", "deep"], ["50 42 74 74 50 74", "shade"],
      ["26 74 50 74 18 88", "shade"], ["50 74 18 88 50 88", "body"],
      ["74 74 50 74 82 88", "deep"], ["50 74 82 88 50 88", "shade"],
    ),
    q: fold(
      ["10 16 24 56 34 40", "body"], ["10 16 34 40 26 30", "accent"],
      ["34 6 34 40 50 44", "shade"], ["34 6 24 56 34 40", "body"],
      ["50 44 34 40 24 56", "shade"], ["66 6 66 40 50 44", "deep"], ["34 6 50 44 47 26", "accent"],
      ["66 6 76 56 66 40", "shade"], ["66 6 50 44 53 26", "glow"],
      ["90 16 76 56 66 40", "deep"], ["90 16 66 40 74 30", "glow"],
      ["50 44 66 40 76 56", "deep"], ["24 56 50 44 76 56 50 66", "body"],
      ["24 56 50 66 34 72", "shade"], ["76 56 50 66 66 72", "deep"],
      ["34 72 50 66 20 88", "body"], ["50 66 20 88 50 88", "shade"],
      ["66 72 50 66 80 88", "deep"], ["50 66 80 88 50 88", "accent"],
    ),
    k: fold(
      ["45 3 55 3 50 14", "accent"], ["38 9 38 19 50 14", "accent"], ["62 9 62 19 50 14", "glow"], ["45 28 55 28 50 14", "glow"],
      ["14 26 36 26 32 44", "body"], ["14 26 20 48 32 44", "shade"],
      ["36 26 50 34 32 44", "shade"], ["50 34 32 44 50 56", "body"],
      ["86 26 64 26 68 44", "shade"], ["86 26 80 48 68 44", "deep"],
      ["64 26 50 34 68 44", "deep"], ["50 34 68 44 50 56", "shade"],
      ["20 48 32 44 50 56 30 66", "body"], ["80 48 68 44 50 56 70 66", "deep"],
      ["30 66 50 56 70 66 50 72", "accent"],
      ["30 66 50 72 18 88", "body"], ["50 72 18 88 50 88", "shade"],
      ["70 66 50 72 82 88", "deep"], ["50 72 82 88 50 88", "shade"],
    ),
  },
};

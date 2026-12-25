/** Posições de exemplo usadas só para ilustrar as páginas. */
export const START_POSITION = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";

// 1. e4 e5 2. Cf3 Cc6 3. Bc4 Cd4: tomar o peão de e5 perde para 4... Dg5.
export const BLUNDER = {
  position: "r1bqkbnr/pppp1ppp/8/4p3/2BnP3/5N2/PPPP1PPP/RNBQK2R",
  label: "Example: taking on e5 with the knight is a mistake; taking on d4 is the best move",
  arrows: [
    { from: "f3", to: "e5", color: "var(--color-sun)" },
    { from: "f3", to: "d4", color: "var(--color-gold)" },
  ],
};

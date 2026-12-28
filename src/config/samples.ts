/** Posições de exemplo usadas só para ilustrar as páginas. */
/** O tabuleiro vivo do modo Powers: fogo e pedra no meio de uma partida. */
export const POWERS_BOARD = {
  position: "r2q1rk1/pp2bppp/2n2n2/3p4/8/2N2N2/PPP1BPPP/R2Q1RK1",
  label: "Example: a board with squares on fire and rocks in the way",
};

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

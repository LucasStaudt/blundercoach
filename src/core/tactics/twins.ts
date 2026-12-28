// The candidate works on exactly one of the two boards.
export const TWINS = [
  {
    question: "Where does Black’s Nxc2+ win the rook?",
    boards: ["r1bk1b1r/ppp2ppp/5n2/1B2p3/1n6/N4N2/PPPP1PPP/R1B1K2R b KQ - 3 8",
      "r1bk1b1r/ppp2ppp/5n2/1B2p3/1n6/2N2N2/PPPP1PPP/R1B1K2R b KQ - 3 8"],
    answer: 1, arrow: {from:"b4",to:"c2"}, defender:"a3",
    why:"On A, the knight on a3 takes back on c2. On B it stands on c3, so the king has to move and the rook on a1 falls.",
  },
  {
    question: "Where is White’s Re8 checkmate?",
    boards: ["6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
      "6k1/5pp1/7p/8/8/8/5PPP/4R1K1 w - - 0 1"],
    answer: 0, arrow: {from:"e1",to:"e8"}, defender:"h7",
    why:"On A, Black’s own pawns shut the king in. On B, the h-pawn has moved. After Re8+ the king escapes to h7.",
  },
  {
    question: "Where is White’s Qxf7 checkmate?",
    boards: ["r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
      "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/4P3/3B4/PPPP1PPP/RNB1K1NR w KQkq - 4 4"],
    answer: 0, arrow: {from:"h5",to:"f7"}, defender:"c4",
    why:"The bishop on c4 protects f7 on A. On B it is on d3. The king can take the queen on f7.",
  },
] as const;

import { Chess } from "chess.js";
import { expect, it } from "vitest";
import { DUELS, type DuelId } from "../chess/duel";
import { POSITIONS } from "./positions";

const lines: Partial<Record<DuelId,string>> = {
  "theory": "e4 e5 Nf3 Nc6 Bc4 Bc5 d3 d6 Nc3 Nf6 Bg5 Be6 O-O-O Qd7",
  "champion": "d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O Bd3 Nbd7 Qc2 Re8 Nge2 c6 O-O Nf8 Rab1 a5 a3 Bd6 b4 axb4 axb4 b5",
  "vance": "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O Rc8 Bb3 Ne5 h4 h5 Kb1 Re8",
  "morphy": "Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 Be2 O-O O-O Re8 Re1 Bf8 Bf4 c6 Qd2 Qc7 Rad1 b5",
  "philidor": "d4 d5 c4 e6 Nc3 c6 cxd5 exd5 e4 dxe4 Nxe4 Kd7 Ke2 Ke6 Nc5+ Kd5 Ke3 b6 Nd3 f6 b3 a5",
  "presto": "Nf3 Ne7 Bg5 Qe6 Bxe7 Qxe7 Nd5 Qd8 c3 c6 Ne3 d6 d4 Bb6 Bc4 O-O O-O Nd7"
};

it("reaches each jump-in position legally from its original board", () => {
  for (const id of Object.keys(POSITIONS) as DuelId[]) {
    const game = new Chess(DUELS[id].start);
    for (const move of lines[id]!.split(" ")) game.move(move);
    expect(game.fen()).toBe(POSITIONS[id]?.fen);
    expect(game.turn()).toBe("w");
    expect(game.isGameOver()).toBe(false);
  }
});

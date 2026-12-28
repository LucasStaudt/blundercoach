import { Chess } from "chess.js";
import { engineMoveOf, parseEngineMove, type Color, type Game } from "../chess/game";
import type { ScoredPosition } from "../engine/scoring";
import { gamePerformance, measureForm } from "../progress/form";
import { winChance } from "../progress/marks";

export const grades = ["Brilliant", "Best", "Excellent", "Good", "Inaccuracy", "Mistake", "Blunder"] as const;
export type Grade = typeof grades[number];

const value = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

// Conservative signal: the best line actually gives up material, even after
// the immediate recapture. Avoid calling ordinary trades sacrifices.
function sacrifice(fen: string, line: readonly string[]) {
  if (line.length < 3) return false;
  const board = new Chess(fen);
  let balance = 0;
  for (const [i, uci] of line.slice(0, 3).entries()) {
    const move = board.move(parseEngineMove(uci));
    if (!i && (move.piece === "p" || move.piece === "k")) return false;
    if (i === 1 && move.to !== line[0].slice(2, 4)) return false;
    const gain = (move.captured ? value[move.captured] : 0) + (move.promotion ? value[move.promotion] - 1 : 0);
    balance += i === 1 ? -gain : gain;
  }
  return balance <= -2;
}

function grade(before: ScoredPosition, played: string, score: number, loss: number): Grade {
  if (before.line[0] === played || score === 100_000) {
    if (loss <= .01 && score >= -30 && score < 100_000 && sacrifice(before.fen, before.line)) return "Brilliant";
    return "Best";
  }
  if (loss >= .15) return "Blunder";
  if (loss >= .10) return "Mistake";
  if (loss >= .04) return "Inaccuracy";
  return loss >= .015 ? "Good" : "Excellent";
}

export function performance(game: Game, player: Color, positions: ScoredPosition[]) {
  const rows = game.moves.map((move, i) => {
    const before = positions[i];
    const [, side, , , , number] = before.fen.split(" ");
    const mine = side === player[0];
    const sign = mine ? 1 : -1;
    const score = positions[i + 1].score * sign;
    const loss = Math.max(0, winChance(before.score * sign) - winChance(score));
    const played = engineMoveOf(move);
    const best = before.line[0];
    return {
      mine, fen: before.fen, played, best,
      label: number + (side === "w" ? ". " : "... ") + move.notation,
      grade: grade(before, played, score, loss),
      before: before.score, after: positions[i + 1].score,
      loss, accuracy: 100 * Math.exp(-6 * loss),
    };
  });
  const scores = positions.map(p => p.score);
  const sides = [true, false].map(mine => {
    const moves = rows.filter(row => row.mine === mine);
    const form = measureForm(mine ? scores : scores.map(s => -s), mine === rows[0]?.mine);
    return {
      rating: gamePerformance(form),
      accuracy: moves.length ? Math.round(moves.reduce((sum, m) => sum + m.accuracy, 0) / moves.length) : null,
      counts: grades.map(g => moves.filter(m => m.grade === g).length),
    };
  });
  return { rows, sides };
}

import { Chess } from "chess.js";
import { engineMoveOf, parseEngineMove, type Color, type Game } from "../chess/game";
import type { ScoredPosition } from "../engine/scoring";
import { gamePerformance } from "../progress/form";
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

// Single-game heuristic only. Keep the profile's historical loss metric unchanged.
export function decisionPerformance(moves: readonly { loss: number; forced: boolean; before: number }[]) {
  let decisions = 0, sum = 0, squares = 0;
  for (const { loss, forced, before } of moves) {
    // A forced reply or routine play in a decided position tells us little.
    // Still count a move that gives back a substantial advantage.
    if (forced || (winChance(Math.abs(before)) >= .95 && loss < .04)) continue;
    decisions++;
    sum += loss;
    // Limit the influence of a single outlier beyond the blunder threshold.
    squares += Math.min(.15, loss) ** 2;
  }
  if (!decisions) return { decisions, rating: null };
  const mean = sum / decisions;
  const rms = Math.sqrt(squares / decisions);
  const rating = gamePerformance({ moves: decisions, loss: (mean + Math.max(mean, rms)) / 2 });
  return { decisions, rating };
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
      mine, fen: before.fen, played, best, forced: new Chess(before.fen).moves().length === 1,
      label: number + (side === "w" ? ". " : "... ") + move.notation,
      grade: grade(before, played, score, loss),
      before: before.score, after: positions[i + 1].score,
      loss, accuracy: 100 * Math.exp(-6 * loss),
    };
  });
  const sides = [true, false].map(mine => {
    const moves = rows.filter(row => row.mine === mine);
    return {
      ...decisionPerformance(moves),
      accuracy: moves.length ? Math.round(moves.reduce((sum, m) => sum + m.accuracy, 0) / moves.length) : null,
      counts: grades.map(g => moves.filter(m => m.grade === g).length),
    };
  });
  return { rows, sides };
}

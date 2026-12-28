import type { Difficulty } from "../road/road";
import type { FactKind } from "./facts";
import { gameId, type CoachProgress } from "./habits";
import { slipId, type Notebook, type OwnGame, type RivalResult } from "./notebook";
import type { Training } from "./training";
import { weakSpots } from "./focus";
import { outcomeOf, type Game } from "../chess/game";
import type { RatedGame } from "../progress/progress";

export const QUESTS: Record<FactKind, [string, string]> = {
  "missed-mate": ["Final blow", "I left the door open. You knocked."],
  "allowed-mate": ["Under siege", "Your king sent me a postcard. No return address."],
  "loose-piece": ["The night watch", "Do your pieces always travel alone?"],
  "bad-trade": ["The pawn shop", "A rook for a pawn? I love your prices."],
  fork: ["Fork patrol", "I brought one knight and two dinner reservations."],
  "lost-material": ["Second thoughts", "You saw your move. Did you see mine?"],
  "missed-material": ["Lost and found", "Free pieces. No receipt required."],
  "worse-position": ["Quiet trouble", "Even a quiet move can make a racket."],
};

export function turningPointOf(duel: Training) {
  const [first, ...rest] = duel.stops;
  return first && rest.reduce((worst, stop) => stop.loss > worst.loss ? stop : worst, first).mistake;
}

export function turningPointId(duel: Training) {
  const mistake = turningPointOf(duel);
  return mistake && slipId(gameId(duel.game, duel.player), mistake.ply);
}

export function duelResult(duel: Training, chapter: number, at: number): RivalResult {
  const id = turningPointId(duel);
  return {
    at, chapter: duel.matchup?.chapter ?? chapter, ...(duel.matchup && {matchup:duel.matchup}), focus: duel.focus[0] ?? "loose-piece",
    outcome: outcomeOf(duel.game, duel.player) ?? "loss",
    ...(id && {memory: {id, solved: false}}),
  };
}

export function recall(book: Notebook, result = book.rivalry.at(-1)) {
  return result?.memory && book.slips.find(s => s.id === result.memory?.id);
}


export function rivalGreeting(book: Notebook) {
  const last = book.rivalry.at(-1);
  if (!last) return null;
  const slip = recall(book, last);
  if (slip) {
    const move = Math.floor(slip.mistake.ply / 2) + 1;
    if (last.memory?.solved) return "You fixed move " + move + ". There goes page one of my master plan.";
    return "Remember " + slip.mistake.played.notation + " on move " + move + "? I put a bookmark there. With a tiny crown.";
  }
  if (last.corrected) return "You fixed that move. There goes page one of my master plan.";
  if (last.outcome === "draw") return "I found a way to split the trophy. How attached are you to the handles?";
  return last.outcome === "win" ? "You got me last time. I spent all night studying. Well, most of the ad break."
    : "A rematch? Good. My victory speech needs a second draft.";
}

export function rivalPlan(coach: CoachProgress, book: Notebook) {
  const spots = weakSpots(coach, book.trials);
  const last = book.rivalry.at(-1);
  const focus = spots.map(s => s.kind);
  const remembered = recall(book, last)?.mistake.fact.kind ?? last?.pattern;
  if (last?.outcome === "loss" && !last.memory?.solved && !last.corrected && remembered && focus.includes(remembered)) {
    focus.unshift(...focus.splice(focus.indexOf(remembered), 1));
  }
  if (!focus.length) focus.push("loose-piece", "bad-trade", "fork");
  if (last?.outcome === "win" && last.focus === focus[0] && focus.length > 1) focus.push(focus.shift()!);
  return { focus: focus.slice(0, 2), evidence: spots.find(s => s.kind === focus[0]) };
}

export function chapterInvite(chapter: number, book: Notebook, mode: Difficulty = "medium") {
  return !book.rivalry.some(result => result.chapter === chapter && (result.matchup?.mode ?? "medium") === mode);
}

export function trends(coach: CoachProgress) {
  const size = Math.min(20, Math.floor(coach.games.length / 2));
  if (size < 3) return null;
  const games = coach.games.slice(-size * 2);
  const rows = (Object.keys(QUESTS) as FactKind[]).map(kind => {
    const hits = games.map(g => g.mistakes.some(m => m.kind === kind));
    return { kind, before: hits.slice(0, size).filter(Boolean).length, now: hits.slice(size).filter(Boolean).length };
  }).filter(row => row.before + row.now > 0).sort((a,b) => b.now - a.now || b.before - a.before);
  return { size, rows };
}

export function pastSnapshot(games: readonly RatedGame[], openings: readonly OwnGame[], cutoff: number) {
  const sample = games.filter(g => g.at <= cutoff).at(-1);
  if (!sample) return null;
  return { rating: sample.rating, at: sample.at, lines: openings.filter(g => g.at <= cutoff) };
}

export function rememberedMove(lines: readonly OwnGame[], game: Game) {
  const side = game.fen.split(" ")[1] === "w" ? "white" : "black";
  const counts = new Map<string, number>();
  for (const entry of lines) {
    const move = entry.line[game.moves.length];
    if (entry.player === side && move && game.moves.every((m,i) => m.notation === entry.line[i])) {
      counts.set(move, (counts.get(move) ?? 0) + 1);
    }
  }
  return [...counts].sort((a,b) => b[1] - a[1])[0]?.[0];
}

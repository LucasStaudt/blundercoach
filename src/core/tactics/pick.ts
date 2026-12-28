import type { Puzzle } from "./puzzle";

const GHOST_SHARE = 0.4;

// Use the same distribution of game phases for both answers. Never reveal the previous capture.
function pieces(puzzle: Puzzle) {
  const [placement] = puzzle.before.split(" ");
  const last = puzzle.kind === "real" ? puzzle.line[0] : puzzle.last;
  const target = last.slice(2,4);
  const row = placement.split("/")[8 - Number(target[1])].replace(/\d/g,n => ".".repeat(Number(n)));
  const capture = row[target.charCodeAt(0)-97] !== "." || puzzle.before.split(" ")[3] === target;
  return placement.replace(/[^a-z]/gi,"").length - Number(capture);
}

export function pickPuzzle(
  puzzles: readonly Puzzle[],
  seen: ReadonlySet<string>,
  rating: number,
  random: () => number = Math.random,
): Puzzle {
  function candidates(kind: Puzzle["kind"]) {
    const all = puzzles.filter(p => p.kind === kind);
    const fresh = all.filter(p => !seen.has(p.id));
    return (fresh.length ? fresh : all).sort((a,b)=>Math.abs(a.rating-rating)-Math.abs(b.rating-rating)).slice(0,36);
  }
  const real = candidates("real");
  const ghosts = candidates("ghost");
  const kind = random() < GHOST_SHARE ? "ghost" : "real";
  const pool = kind === "real" ? real : ghosts;
  const counts = new Set(ghosts.map(pieces));
  const common = real.map(pieces).filter(count => counts.has(count));
  const target = common[Math.floor(random()*common.length)];
  const near = (common.length ? pool.filter(p=>pieces(p) === target) : pool).slice(0,12);
  return near[Math.floor(random()*near.length)];
}

// All browsers use the same UTC date and rating ladder. Separate from personal reviews.
export function dailyFive(puzzles: readonly Puzzle[], date: string) {
  let state = Number(date.replaceAll("-",""));
  const random = () => {
    state = (Math.imul(1664525,state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const seen = new Set<string>();
  return [600, 800, 1050, 1300, 1550].map(rating => {
    const puzzle = pickPuzzle(puzzles, seen, rating, random);
    seen.add(puzzle.id);
    return puzzle;
  });
}

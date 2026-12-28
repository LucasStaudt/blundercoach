import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { engineMoveOf, createGame, legalMoves, playMove, parseEngineMove, resultOf } from "../chess/game";
import { startRating } from "../progress/glicko";
import { award, EMPTY_PROGRESS, parseProgress } from "../progress/progress";
import { mergeProgress } from "../progress/merge";
import { FAMOUS, playerOf, realGameOf } from "./famous";
import { Chess } from "chess.js";
import { TWINS } from "./twins";
import { dailyFive, pickPuzzle } from "./pick";
import { judgeMove, openPuzzle, storyOf, unpackPuzzles, type GhostPuzzle, type RealPuzzle } from "./puzzle";
import { EMPTY_TACTICS, readEyes, recordAttempt, recordFamous, type TacticsProgress } from "./record";

const bank = JSON.parse(readFileSync("public/tactics.json", "utf8"));
const extra = JSON.parse(readFileSync("public/beginner-ghosts.json", "utf8"));
const puzzles = unpackPuzzles({real: bank.real, ghost: [...bank.ghost, ...extra]});

describe("desafios curtos", () => {
  it("sorteia cinco posições distintas e idênticas para todos no dia", () => {
    for (let day = 1; day <= 31; day++) {
      const date = "2026-12-" + String(day).padStart(2,"0");
      const ids = dailyFive(puzzles,date).map(p => p.id);
      expect(new Set(ids).size).toBe(5);
      expect(dailyFive(puzzles,date).map(p => p.id)).toEqual(ids);
    }
  });

  it("oferece fantasmas para iniciantes sem atribuir as variantes a jogadores", () => {
    const practice = puzzles.filter(p => p.kind === "ghost" && !p.fooled && p.rating < 800);
    expect(practice.length).toBeGreaterThanOrEqual(64);
  });

  it("só um dos tabuleiros gêmeos permite o golpe", () => {
    for (const pair of TWINS) {
      pair.boards.forEach((fen,index) => {
        const board = new Chess(fen);
        board.move(pair.arrow);
        if (pair.arrow.to === "c2") {
          expect(board.moves().includes("Nxc2")).toBe(index !== pair.answer);
          if (index === pair.answer) {
            for (const move of board.moves()) {
              board.move(move);
              expect(board.moves({verbose:true}).some(m => m.from === "c2" && m.to === "a1" && m.captured === "r")).toBe(true);
              board.undo();
            }
          }
        } else expect(board.isCheckmate()).toBe(index === pair.answer);
      });
    }
  });
});
const real = puzzles.find((puzzle) => puzzle.kind === "real" && puzzle.line.length === 4) as RealPuzzle;
const ghost = puzzles.find((puzzle) => puzzle.kind === "ghost") as GhostPuzzle;
const play = startRating(1200);
const attempt = (tactics: TacticsProgress, at: number, right: boolean, helped = false) =>
  recordAttempt(tactics, play, { puzzle: real, call: "real", right, helped, at });

describe("posições das táticas", () => {
  it("todas abrem, e todos os lances guardados são legais", () => {
    expect(new Set(puzzles.map(({ id }) => id)).size).toBe(puzzles.length);
    for (const puzzle of puzzles) {
      let game = openPuzzle(puzzle);
      expect(resultOf(game).kind).toBe("playing");
      if (puzzle.kind === "ghost") {
        const legal = legalMoves(game).map(engineMoveOf);
        expect(puzzle.sound.every((move) => legal.includes(move))).toBe(true);
        // A isca nunca pode estar entre os lances bons.
        expect(puzzle.sound).not.toContain(puzzle.line[0]);
      }
      for (const move of storyOf(puzzle)) {
        const next = playMove(game, parseEngineMove(move));
        expect(next, `${puzzle.id} ${move}`).not.toBeNull();
        game = next!;
      }
    }
  }, 60_000);

  it("um golpe só vale com a palavra certa e todos os lances", () => {
    const start = openPuzzle(real);
    const [, first, , last] = real.line;
    const half = judgeMove(real, "real", start, parseEngineMove(first));
    expect(half?.kind).toBe("go-on");
    const next = half?.kind === "go-on" ? half.game : start;
    expect(judgeMove(real, "real", next, parseEngineMove(last))?.kind).toBe("right");
    expect(judgeMove(real, "ghost", start, parseEngineMove(first))).toMatchObject({ kind: "bad-call", found: true });
    const other = legalMoves(start).find((move) => engineMoveOf(move) !== first)!;
    expect(judgeMove(real, "real", start, other)?.kind).toBe("bad-move");
  });

  it("um fantasma pede a palavra certa e um lance que não estrague nada", () => {
    const start = openPuzzle(ghost);
    expect(judgeMove(ghost, "ghost", start, parseEngineMove(ghost.sound[0]))?.kind).toBe("right");
    expect(judgeMove(ghost, "ghost", start, parseEngineMove(ghost.line[0]))?.kind).toBe("bad-move");
    expect(judgeMove(ghost, "real", start, parseEngineMove(ghost.sound[0]))?.kind).toBe("bad-call");
  });

  it("escolhe perto do rating, sem repetir", () => {
    const seen = new Set<string>();
    for (let turn = 0; turn < 40; turn++) {
      const puzzle = pickPuzzle(puzzles, seen, 1300);
      expect(seen.has(puzzle.id)).toBe(false);
      expect(Math.abs(puzzle.rating - 1300)).toBeLessThan(150);
      seen.add(puzzle.id);
    }
  });
});

describe("rating das táticas", () => {
  it("parte do rating do Play, sobe com acerto e cai com erro", () => {
    expect(attempt(EMPTY_TACTICS, 1, true).rating!.value).toBeGreaterThan(1200);
    expect(attempt(EMPTY_TACTICS, 1, false).rating!.value).toBeLessThan(1200);
  });

  it("com ajuda não mexe no rating nem conta como acerto", () => {
    const helped = attempt(attempt(EMPTY_TACTICS, 1, true), 2, true, true);
    expect(helped.rating).toEqual(attempt(EMPTY_TACTICS, 1, true).rating);
    expect(helped.attempts[1]).toMatchObject({ right: false, rating: null });
    expect(readEyes(helped).real.shown).toBe(1);
  });

  it("só a primeira tentativa em uma posição famosa vale rating", () => {
    const game = { id: "opera", difficulty: 1000, helped: false } as const;
    const lost = recordFamous(EMPTY_TACTICS, play, { ...game, outcome: "loss", at: 1 });
    const won = recordFamous(lost, play, { ...game, outcome: "win", at: 2 });
    expect(lost.rating!.value).toBeLessThan(1200);
    expect(won.rating).toEqual(lost.rating);
    expect(won.famous).toEqual([{ ...lost.famous[0], best: "alone" }]);
  });

  it("dá pontos uma vez, sobrevive ao salvar e junta dois aparelhos", () => {
    const before = { ...EMPTY_PROGRESS, rating: play };
    const once = award(before, { ...before, tactics: attempt(EMPTY_TACTICS, 1, true) });
    expect(once.points).toBe(3);
    expect(award(once, once).points).toBe(3);
    expect(parseProgress(JSON.stringify(once))).toEqual(once);
    const other = award(before, { ...before, tactics: attempt(EMPTY_TACTICS, 5, true) });
    const merged = mergeProgress(once, other);
    expect(merged.tactics.attempts.map(({ at }) => at)).toEqual([1, 5]);
    expect(merged.points).toBe(6);
    // Quem salvou antes de este modo existir continua com tudo.
    expect(parseProgress(JSON.stringify({ ...before, tactics: undefined })).tactics).toEqual(EMPTY_TACTICS);
  });
});

describe("posições famosas", () => {
  it.each(FAMOUS.map((position) => [position.id, position] as const))("%s: a pessoa assume quem venceu", (_, position) => {
    const { start, rest } = realGameOf(position);
    expect(resultOf(createGame(start)).kind).toBe("playing");
    expect(rest.moves.length).toBe(position.moves.split(" ").length - position.from);
    const result = resultOf(rest);
    if (result.kind === "checkmate") expect(result.winner).toBe(playerOf(start));
  });
});

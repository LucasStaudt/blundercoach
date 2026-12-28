import { createGame, engineMoveOf, parseEngineMove, playMove, resultOf, type Color, type Game, type MoveInput } from "../chess/game";

/** O que a pessoa diz antes de jogar: existe um golpe aqui, ou é só um fantasma? */
export type Call = "real" | "ghost";

interface Shared {
  id: string;
  rating: number;
  /** A posição antes do último lance do adversário, para a pessoa ver esse lance acontecer. */
  before: string;
}

/** Existe um golpe. `line` começa no lance do adversário, e depois os lances da pessoa e as respostas se alternam. */
export interface RealPuzzle extends Shared {
  kind: "real";
  line: readonly string[];
  theme: Theme;
}

/** Uma isca que parece ganhar material ou dar mate, mas falha. */
export interface GhostPuzzle extends Shared {
  kind: "ghost";
  last: string;
  /** Os lances que não estragam nada, do melhor para o pior. */
  sound: readonly string[];
  /** O lance que a pessoa jogou naquela partida, e a resposta que o desmente. */
  line: readonly string[];
  /** Rating de quem caiu no Lichess, ou 0 para uma variante de treino. */
  fooled: number;
}

export type Puzzle = RealPuzzle | GhostPuzzle;

/** O tipo de cada golpe. A ordem é a do arquivo dos problemas: um tema novo entra no fim. */
const THEMES = [
  "mate", "backRankMate", "smotheredMate", "fork", "pin", "skewer", "discoveredAttack", "doubleCheck",
  "deflection", "attraction", "trappedPiece", "hangingPiece", "sacrifice", "promotion", "intermezzo",
  "capturingDefender", "interference", "clearance", "xRayAttack", "quietMove", "attack",
] as const;
export type Theme = (typeof THEMES)[number];

/** O arquivo public/tactics.json, descrito em docs/taticas.md. */
export interface PackedPuzzles {
  real: readonly (readonly [id: string, rating: number, before: string, line: string, theme: number])[];
  ghost: readonly (readonly [
    id: string,
    rating: number,
    before: string,
    last: string,
    sound: string,
    line: string,
    fooled: number,
  ])[];
}

export function unpackPuzzles({ real, ghost }: PackedPuzzles): readonly Puzzle[] {
  return [
    ...real.map(([id, rating, before, line, theme]): RealPuzzle => ({
      kind: "real", id, rating, before, line: line.split(" "), theme: THEMES[theme],
    })),
    ...ghost.map(([id, rating, before, last, sound, line, fooled]): GhostPuzzle => ({
      kind: "ghost", id, rating, before, last, sound: sound.split(" "), line: line.split(" "), fooled,
    })),
  ];
}

/** A posição na vez da pessoa, já com o lance do adversário. */
export function openPuzzle(puzzle: Puzzle): Game {
  const last = puzzle.kind === "real" ? puzzle.line[0] : puzzle.last;
  return playMove(createGame(puzzle.before), parseEngineMove(last))!;
}

export function sideOf(puzzle: Puzzle): Color {
  return puzzle.before.split(" ")[1] === "w" ? "black" : "white";
}

/** Os lances que contam a história depois da resposta: a solução, ou o fantasma e o que acontece com ele. */
export function storyOf(puzzle: Puzzle): readonly string[] {
  return puzzle.kind === "real" ? puzzle.line.slice(1) : puzzle.line;
}

/** O lance que uma dica pode apontar: o golpe, ou o melhor lance calmo. */
export function answerOf(puzzle: Puzzle, game: Game): string {
  return puzzle.kind === "real" ? puzzle.line[game.moves.length] : puzzle.sound[0];
}

export type Verdict =
  /** Acertou, e ainda falta. `game` já traz a resposta do adversário. */
  | { kind: "go-on"; after: Game; game: Game }
  | { kind: "right"; after: Game }
  /** Disse certo que havia ou não havia golpe, mas o lance não serve. */
  | { kind: "bad-move"; after: Game }
  /** Disse errado. `found` quando mesmo assim jogou o golpe. */
  | { kind: "bad-call"; after: Game; found: boolean };

/** Confere um lance. Só vale quem acerta as duas coisas: o que disse e o que jogou. */
export function judgeMove(puzzle: Puzzle, call: Call, game: Game, input: MoveInput): Verdict | null {
  const after = playMove(game, input);
  if (!after) return null;
  const played = engineMoveOf(input);
  if (puzzle.kind === "ghost") {
    if (call === "real") return { kind: "bad-call", after, found: false };
    return { kind: puzzle.sound.includes(played) ? "right" : "bad-move", after };
  }
  // Quando há mais de um mate, qualquer um resolve.
  const found = played === puzzle.line[game.moves.length] || resultOf(after).kind === "checkmate";
  if (call === "ghost") return { kind: "bad-call", after, found };
  if (!found) return { kind: "bad-move", after };
  const reply = puzzle.line[after.moves.length];
  if (!reply || resultOf(after).kind === "checkmate") return { kind: "right", after };
  return { kind: "go-on", after, game: playMove(after, parseEngineMove(reply))! };
}

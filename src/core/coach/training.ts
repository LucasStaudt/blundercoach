import { parseMatchup, victorLevel, type Matchup } from "./matchup";
import { gameFrom, turnOf, type Color, type Game, type MoveInput } from "../chess/game";
import { LEVELS, nearestLevel, type Level, type LevelId } from "../engine/levels";
import { LESSON_LOSS, LESSONS, type Mistake, type Study } from "./analysis";
import { FACT_KINDS, type FactKind } from "./facts";

/** Um erro da partida-treino que o treinador fez a pessoa rever, ou que ele deixou passar. */
export interface Stop {
  mistake: Mistake;
  loss: number;
  /** Achou um lance bom ao voltar, preferiu manter o seu, ou o treinador não parou a partida. */
  end: "fixed" | "helped" | "kept" | "passed-over";
}

/** Tudo o que uma partida-treino precisa para continuar depois de fechar a página. */
export interface Training {
  matchup?: Matchup;
  player: Color;
  level: Level;
  /** Os pontos fracos que o treinador procura testar, do mais importante para o menos. */
  focus: readonly FactKind[];
  game: Game;
  pendingTest?: FactKind | null;
  stops: readonly Stop[];
  tests: readonly { at: number; kind: FactKind; passed: boolean }[];
}

/** Erros deste tamanho sempre param a partida. */
const HUGE_LOSS = 0.3;
const SERIOUS_LOSS = 0.15;
/** Quantos lances da pessoa deixar passar entre uma parada e outra, para a partida ainda ser uma partida. */
const REST = 3;
const MAX_STOPS = 8;

/** Vale a pena parar a partida por este erro? */
export function shouldStop({ mistake, loss, teachable }: Study, { stops, focus }: Pick<Training, "stops" | "focus">) {
  const made = stops.filter(({ end }) => end !== "passed-over");
  if (!teachable || loss < LESSON_LOSS || made.length >= MAX_STOPS) return false;
  if (loss >= HUGE_LOSS || focus.includes(mistake.fact.kind)) return true;
  const last = made.at(-1);
  const rested = !last || (mistake.ply - last.mistake.ply) / 2 > REST;
  return loss >= SERIOUS_LOSS && rested;
}

/** O resultado de um teste, ou null quando a pessoa errou de outro jeito e ele não diz nada. */
export function testResult(testing: FactKind, study: Study | null): boolean | null {
  if (!study || study.loss < LESSON_LOSS) return true;
  return study.mistake.fact.kind === testing ? false : null;
}

/** Os erros que vão para o caderno: os piores, na ordem em que aconteceram. */
export function lessonsOf({ stops }: Pick<Training, "stops">): Mistake[] {
  return [...stops]
    .sort((a, b) => b.loss - a.loss)
    .slice(0, LESSONS)
    .map(({ mistake }) => mistake)
    .sort((a, b) => a.ply - b.ply);
}

/** Com menos lances do que isso, a partida ainda não diz nada de quem jogou. */
const ENOUGH_MOVES = 8;

export function tellsSomething({ game, player, stops }: Training) {
  const first = turnOf({ ...game, fen: game.start }) === player ? 1 : 0;
  return stops.length > 0 || Math.floor((game.moves.length + first) / 2) >= ENOUGH_MOVES;
}

export type Effort = "easier" | "even" | "harder";

/** A força do treinador, a partir do rating da pessoa. */
export function levelFor(rating: number, effort: Effort): Level {
  const ladder = LEVELS.filter(({ id }) => id !== "trapster");
  const index = ladder.indexOf(nearestLevel(rating)) + { easier: -1, even: 0, harder: 1 }[effort];
  return ladder[Math.min(Math.max(index, 0), ladder.length - 1)];
}

const ENDS: readonly Stop["end"][] = ["fixed", "helped", "kept", "passed-over"];

export function packTraining({ level, game, ...rest }: Training): string {
  return JSON.stringify({ ...rest, level: level.id, moves: game.moves });
}

/** Joga de novo cada lance salvo, para nunca abrir uma posição impossível. */
export function unpackTraining(text: string | null): Training | null {
  try {
    const saved = JSON.parse(text ?? "null") as (Omit<Training, "level" | "game"> & { level: LevelId; moves: MoveInput[] }) | null;
    const matchup = parseMatchup(saved?.matchup);
    const level = matchup ? victorLevel(matchup.victor) : LEVELS.find(({ id }) => id === saved?.level);
    const game = saved && gameFrom(saved.moves);
    if (!level || !game || !["white", "black"].includes(saved.player)) return null;
    return {
      ...(matchup && {matchup}),
      player: saved.player,
      pendingTest: saved.pendingTest && FACT_KINDS.includes(saved.pendingTest) ? saved.pendingTest : undefined,
      level,
      game,
      focus: FACT_KINDS.filter((kind) => saved.focus.includes(kind)).sort((a, b) => saved.focus.indexOf(a) - saved.focus.indexOf(b)),
      stops: saved.stops.filter(
        ({ mistake, loss, end }) =>
          FACT_KINDS.includes(mistake.fact.kind) && mistake.good.length > 0 && loss >= 0 && loss <= 1 && ENDS.includes(end),
      ),
      tests: saved.tests.filter(({ at, kind, passed }) => at >= 0 && FACT_KINDS.includes(kind) && typeof passed === "boolean"),
    };
  } catch {
    return null;
  }
}

import type { Outcome } from "../chess/game";
import { parseRating, startRating, updateRating, type Rating } from "../progress/glicko";
import { isRating, isTime } from "../progress/limits";
import { FAMOUS, type FamousId } from "./famous";
import type { Call, Puzzle } from "./puzzle";

/** Uma posição respondida. */
interface TacticsAttempt {
  at: number;
  id: string;
  kind: Puzzle["kind"];
  call: Call;
  /** Acertou o que disse e o que jogou, sem ajuda. */
  right: boolean;
  /** Rating depois da resposta, ou null quando a pessoa usou ajuda. */
  rating: number | null;
}

/** O que a pessoa fez em uma posição famosa. */
export interface FamousResult {
  id: FamousId;
  /** Quando terminou a primeira tentativa, a única que vale rating. */
  at: number;
  /** Rating depois dela, ou null quando houve ajuda. */
  rating: number | null;
  /** O melhor que já conseguiu. */
  best: "none" | "helped" | "alone";
}

export interface TacticsProgress {
  /** Fica vazio até a primeira resposta. Antes disso, vale o do Play. */
  rating: Rating | null;
  attempts: readonly TacticsAttempt[];
  famous: readonly FamousResult[];
}

export const EMPTY_TACTICS: TacticsProgress = { rating: null, attempts: [], famous: [] };

/** O rating dos golpes vem de milhares de tentativas no Lichess. O dos fantasmas é uma estimativa nossa. */
const DEVIATION = { real: 80, ghost: 150 };
/** A dificuldade das posições famosas foi medida em partidas entre os nossos adversários. */
const FAMOUS_DEVIATION = 150;
const MAX_ATTEMPTS = 400;
const LONGEST_ID = 12;

const trim = (attempts: readonly TacticsAttempt[]) => [...attempts].sort((a, b) => a.at - b.at).slice(-MAX_ATTEMPTS);

/** De onde este modo parte: o rating próprio ou, na primeira vez, o do Play. */
export function tacticsRating(tactics: TacticsProgress, play: Rating | null): Rating | null {
  return tactics.rating ?? (play && startRating(play.value));
}

interface Answer {
  puzzle: Puzzle;
  call: Call;
  right: boolean;
  helped: boolean;
  at: number;
}

export function recordAttempt(tactics: TacticsProgress, play: Rating | null, answer: Answer): TacticsProgress {
  const { puzzle, call, right, helped, at } = answer;
  const before = tacticsRating(tactics, play);
  const rated = before && !helped;
  const rating = rated
    ? updateRating(before, { value: puzzle.rating, deviation: DEVIATION[puzzle.kind] }, right ? "win" : "loss")
    : tactics.rating;
  const attempt: TacticsAttempt = {
    at, id: puzzle.id, kind: puzzle.kind, call, right: right && !helped,
    rating: rated && rating ? Math.round(rating.value) : null,
  };
  return { ...tactics, rating, attempts: trim([...tactics.attempts, attempt]) };
}

/** Guarda uma partida famosa. Só a primeira tentativa, sem ajuda, mexe no rating. */
export function recordFamous(
  tactics: TacticsProgress,
  play: Rating | null,
  { id, difficulty, outcome, helped, at }: { id: FamousId; difficulty: number; outcome: Outcome; helped: boolean; at: number },
): TacticsProgress {
  const best = outcome !== "win" ? "none" : helped ? "helped" : "alone";
  const known = tactics.famous.find((result) => result.id === id);
  if (known) {
    const joined = { ...known, best: better(known.best, best) };
    return { ...tactics, famous: tactics.famous.map((result) => (result.id === id ? joined : result)) };
  }
  const before = tacticsRating(tactics, play);
  const rated = before && !helped;
  const rating = rated ? updateRating(before, { value: difficulty, deviation: FAMOUS_DEVIATION }, outcome) : tactics.rating;
  const result: FamousResult = { id, at, rating: rated && rating ? Math.round(rating.value) : null, best };
  return { ...tactics, rating, famous: [...tactics.famous, result] };
}

const BESTS = ["none", "helped", "alone"] as const;
const better = (a: FamousResult["best"], b: FamousResult["best"]) => BESTS[Math.max(BESTS.indexOf(a), BESTS.indexOf(b))];

/** Os olhos da pessoa, nas últimas respostas sem ajuda. */
export interface Eyes {
  /** De todos os golpes que apareceram, quantos ela disse que existiam. */
  real: { shown: number; seen: number };
  /** De todas as posições sem golpe, em quantas ela viu um fantasma. */
  ghosts: { shown: number; seen: number };
}

const EYES_WINDOW = 100;

export function readEyes({ attempts }: TacticsProgress): Eyes {
  const recent = attempts.filter(({ rating }) => rating !== null).slice(-EYES_WINDOW);
  const count = (kind: Puzzle["kind"]) => {
    const shown = recent.filter((attempt) => attempt.kind === kind);
    return { shown: shown.length, seen: shown.filter(({ call }) => call === "real").length };
  };
  return { real: count("real"), ghosts: count("ghost") };
}

/** Tudo o que mexeu no rating, na ordem, para o gráfico. */
export function tacticsHistory({ attempts, famous }: TacticsProgress) {
  return [...attempts, ...famous]
    .flatMap(({ at, id, rating }) => (rating === null ? [] : [{ at, id, rating }]))
    .sort((a, b) => a.at - b.at);
}

export function mergeTactics(a: TacticsProgress, b: TacticsProgress, rating: Rating | null): TacticsProgress {
  const attempts = new Map([...b.attempts, ...a.attempts].map((attempt) => [`${attempt.at} ${attempt.id}`, attempt]));
  const famous = new Map(a.famous.map((result) => [result.id, result]));
  for (const result of b.famous) {
    const known = famous.get(result.id);
    const first = known && known.at <= result.at ? known : result;
    famous.set(result.id, { ...first, best: better(known?.best ?? "none", result.best) });
  }
  return { rating, attempts: trim([...attempts.values()]), famous: [...famous.values()].sort((x, y) => x.at - y.at) };
}

/** Lê o que foi salvo, sem dar nada como certo. */
export function parseTactics(saved: Partial<TacticsProgress> | undefined): TacticsProgress {
  const list = <T,>(value: readonly T[] | undefined): readonly T[] => (Array.isArray(value) ? value : []);
  const isScore = (rating: unknown) => rating === null || isRating(rating);
  const famous = list(saved?.famous).filter(
    (result) =>
      FAMOUS.some(({ id }) => id === result?.id) && isTime(result.at) && isScore(result.rating) && BESTS.includes(result.best),
  );
  return {
    rating: parseRating(saved?.rating),
    attempts: trim(
      list(saved?.attempts)
        .filter(
          (attempt) =>
            isTime(attempt?.at) &&
            typeof attempt.id === "string" &&
            attempt.id.length <= LONGEST_ID &&
            ["real", "ghost"].includes(attempt.kind) &&
            ["real", "ghost"].includes(attempt.call) &&
            typeof attempt.right === "boolean" &&
            isScore(attempt.rating),
        )
        .map(({ at, id, kind, call, right, rating }) => ({ at, id, kind, call, right, rating })),
    ),
    famous: [...new Map(famous.map(({ id, at, rating, best }) => [id, { id, at, rating, best }])).values()],
  };
}

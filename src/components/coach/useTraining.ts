"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { readProgress, updateProgress } from "@/components/play/useProgress";
import {
  engineMoveOf,
  legalMoves,
  outcomeOf,
  parseEngineMove,
  playMove,
  playNotation,
  resultOf,
  rewind,
  turnOf,
  checkedKing,
  type Game,
  type MoveInput,
} from "@/core/chess/game";
import { LESSON_LOSS, studyMove, type Study } from "@/core/coach/analysis";
import { gameId, recordReading } from "@/core/coach/habits";
import { ideaOfMove, type MoveIdea } from "@/core/coach/hints";
import { keepSlips, keepThought, keepTrials, type Thought } from "@/core/coach/notebook";
import { chooseCoachMove } from "@/core/coach/steer";
import { lessonsOf, levelFor, shouldStop, tellsSomething, testResult, type Stop, type Training } from "@/core/coach/training";
import type { Coach } from "@/core/coach/voices";
import { bestScore, depthOf, type Candidate } from "@/core/engine/sight";
import { Stockfish } from "@/core/engine/stockfish";
import { winChance } from "@/core/progress/marks";
import { nameOf, type Book } from "@/core/openings/book";
import { openingReply } from "@/core/openings/own";
import { updateNotebook } from "./notebookStore";
import { loadBook } from "./openingBook";
import { readOwnGames } from "./ownGames";
import { savedRival, savedTraining } from "./savedTraining";

/** Até onde o Stockfish confere os lances da pessoa. */
const STUDY_DEPTH = 10;
/** Pausa mínima, para dar tempo de ver o próprio lance antes da resposta. */
const REPLY_DELAY_MS = 700;
/** Até quando o treinador joga pelo livro, contando os lances dos dois lados. */
const BOOK_MOVES = 10;
/** Até quando ele evita lances esquisitos, também fora do livro. */
const OPENING_MOVES = 20;
const FALLBACK_RATING = 800;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A ajuda pedida, em passos: o que procurar, qual peça e, por fim, o lance. */
interface Help {
  idea: MoveIdea;
  shows: "idea" | "piece" | "move";
}

export type Step =
  /** A vez da pessoa, com as dicas que ela já pediu. */
  | { name: "mine"; help: Help | null }
  | { name: "checking"; after: Game }
  /** O treinador parou a partida: `after` mostra o lance e a resposta que o castiga. */
  | { name: "stopped"; after: Game; study: Study; thought: Thought | null }
  /** De volta à posição de antes do erro. */
  | { name: "retrying"; study: Study; missed: string | null; help: Help | null; helped: boolean }
  | { name: "coach" }
  | { name: "failed" }
  | { name: "over" };

/** Uma partida contra o treinador: ele puxa para os pontos fracos, para no erro, volta o lance e explica. */
export function useTraining(coach: Coach, onDuelEnd?: (done: Training) => void) {
  const storage = onDuelEnd ? savedRival : savedTraining;
  const [training, setTraining] = useState<Training | null>(null);
  const [step, setStep] = useState<Step>({ name: "over" });
  /** A última coisa que o treinador disse, fora das paradas. */
  const [said, setSaid] = useState("");
  /** A ideia do último lance dele, para quem perguntar. */
  const [plan, setPlan] = useState<MoveIdea | null>(null);
  const engine = useRef<Stockfish | null>(null);
  const studied = useRef<Promise<Candidate[]> | null>(null);
  // Muda a cada passo, para ignorar respostas que chegam atrasadas.
  const run = useRef(0);

  const playing = training !== null && step.name !== "over";
  useEffect(() => {
    if (training && playing && training.game.moves.length > 0) storage.save(training);
  }, [training, playing, storage]);

  function fail(id: number) {
    if (id !== run.current) return;
    close();
    setStep({ name: "failed" });
  }

  function close() {
    engine.current?.dispose();
    engine.current = null;
    studied.current = null;
  }

  function study(fen: string) {
    engine.current ??= Stockfish.start();
    studied.current = engine.current.candidates(fen, STUDY_DEPTH);
    studied.current.catch(() => {});
    return studied.current;
  }

  /** Passa a vez: pede o lance do treinador ou começa a olhar a posição da pessoa. */
  function giveTurn(next: Training) {
    setTraining(next);
    if (resultOf(next.game).kind !== "playing") return finish(next);
    if (turnOf(next.game) === next.player) {
      void study(next.game.fen);
      setStep({ name: "mine", help: null });
    } else {
      setStep({ name: "coach" });
      void answer(next);
    }
  }

  async function answer(current: Training) {
    const id = ++run.current;
    const { game, player, level, focus } = current;
    try {
      const pause = wait(REPLY_DELAY_MS);
      engine.current ??= Stockfish.start();
      const candidates = await engine.current.candidates(game.fen, depthOf(level.sight));
      const fromBook = game.moves.length < BOOK_MOVES ? await playBook(current, candidates) : null;
      if (id !== run.current) return;
      const person = levelFor(readProgress().rating?.value ?? FALLBACK_RATING, "even").sight;
      const chosen =
        fromBook ??
        (await chooseCoachMove({
          engine: engine.current,
          fen: game.fen,
          candidates,
          coach: level.sight,
          person,
          focus,
          last: game.moves.at(-1)?.to,
          opening: game.moves.length < OPENING_MOVES,
        }));
      await pause;
      if (id !== run.current) return;
      const next = playMove(game, parseEngineMove(chosen.move));
      if (!next) throw new Error("O treinador tentou um lance ilegal.");
      setPlan(ideaOfMove(game.fen, chosen.move));
      if (fromBook?.said) setSaid(fromBook.said);
      giveTurn({ ...current, game: next, player, pendingTest: chosen.testing });
    } catch {
      fail(id);
    }
  }

  function move(input: MoveInput) {
    if (!training || !studied.current || (step.name !== "mine" && step.name !== "retrying")) return;
    const after = playMove(training.game, input);
    if (after) void judge(training, after, input, step);
  }

  async function judge(current: Training, after: Game, input: MoveInput, from: Step & { name: "mine" | "retrying" }) {
    const id = ++run.current;
    setStep({ name: "checking", after });
    setPlan(null);
    try {
      const candidates = await studied.current!;
      if (id !== run.current) return;
      const { notation } = after.moves[after.moves.length - 1];
      const found = studyMove(current.game.fen, current.game.moves.length, { ...input, notation }, candidates);
      const bad = found !== null && found.loss >= LESSON_LOSS;
      if (from.name === "retrying") {
        if (bad) return setStep({ ...from, missed: notation });
        setSaid(coach.training.fixed);
        return giveTurn({ ...withStop(current, from.study, from.helped ? "helped" : "fixed"), game: after });
      }
      // Um teste só vale no primeiro lance e sem dica.
      const kind = current.pendingTest;
      const passed = kind && !from.help ? testResult(kind, found) : null;
      const tests = passed === null || !kind ? current.tests : [...current.tests, { at: Date.now(), kind, passed }];
      const tested = { ...current, tests, pendingTest: null };
      if (!onDuelEnd && found && shouldStop(found, current)) {
        setTraining(tested);
        return setStep({ name: "stopped", after, study: found, thought: null });
      }
      setSaid(passed ? coach.training.passed : "");
      giveTurn({ ...(bad ? withStop(tested, found, "passed-over") : tested), game: after });
    } catch {
      fail(id);
    }
  }

  function begin(fresh: Training) {
    run.current++;
    setPlan(null);
    setSaid(coach.training.greeting);
    engine.current ??= Stockfish.start();
    engine.current.newGame().catch(() => {});
    giveTurn(fresh);
    window.scrollTo({ top: 0 });
  }

  function finish(done: Training) {
    run.current++;
    close();
    storage.save(null);
    setStep({ name: "over" });
    onDuelEnd?.(done);
    if (!tellsSomething(done)) return;
    const now = new Date();
    const id = gameId(done.game, done.player);
    const mistakes = lessonsOf(done);
    updateProgress((current) => ({ ...current, coach: recordReading(current.coach, id, mistakes, now.getTime()) }));
    updateNotebook((notebook) => keepTrials(keepSlips(notebook, id, mistakes, now, true), done.tests));
  }

  /** Uma dica, na vez da pessoa ou depois de uma parada. */
  async function askHelp(show: boolean) {
    if (!training || (step.name !== "mine" && step.name !== "retrying")) return;
    const id = run.current;
    try {
      const candidates = await studied.current!;
      if (id !== run.current) return;
      const best = candidates.reduce((top, one) => (bestScore(one) > bestScore(top) ? one : top));
      const idea = ideaOfMove(training.game.fen, best.move);
      setStep((current) => {
        if (current.name !== "mine" && current.name !== "retrying") return current;
        const help: Help = { idea, shows: show ? "move" : current.help ? "piece" : "idea" };
        return current.name === "mine" ? { ...current, help } : { ...current, help, helped: true, missed: null };
      });
    } catch {
      fail(id);
    }
  }

  // O Next guarda a página ao navegar: sair fecha o Stockfish, e voltar retoma de onde parou.
  const wakeUp = useEffectEvent(() => {
    if (!training || !playing || step.name === "failed") return;
    if (step.name === "stopped" || step.name === "retrying") void study(training.game.fen);
    else giveTurn(training);
  });
  useEffect(() => {
    const timer = setTimeout(wakeUp, 0);
    return () => clearTimeout(timer);
  }, []);
  useEffect(
    () => () => {
      run.current++;
      engine.current?.dispose();
      engine.current = null;
      studied.current = null;
    },
    [],
  );

  const mine = step.name === "mine" || step.name === "retrying";
  const shown = step.name === "checking" || step.name === "stopped" ? step.after : training?.game;
  return {
    training,
    step,
    said,
    plan,
    playing,
    begin,
    askHelp: (show: boolean) => void askHelp(show),
    tryAgain: () => {
      if (step.name === "stopped") setStep({ name: "retrying", study: step.study, missed: null, help: null, helped: false });
    },
    think: (thought: Thought) => {
      if (step.name !== "stopped") return;
      updateNotebook((notebook) => keepThought(notebook, thought, Date.now()));
      setStep({ ...step, thought });
    },
    keep: () => {
      if (!training || step.name !== "stopped") return;
      setSaid(coach.training.kept);
      giveTurn({ ...withStop(training, step.study, "kept"), game: step.after });
    },
    takeBack: () => {
      if (!training) return;
      run.current++;
      setPlan(null);
      setSaid("");
      giveTurn({ ...training, pendingTest: null, game: rewind(training.game, training.game.moves.length - 2) });
    },
    canTakeBack: step.name === "mine" && (training?.game.moves.length ?? 0) >= 2 + (training?.player === "black" ? 1 : 0),
    retry: () => training && giveTurn(training),
    close: () => setTraining(null),
    stop: () => training && finish(training),
    outcome: training && outcomeOf(training.game, training.player),
    board: shown && {
      fen: shown.fen,
      moves: mine ? legalMoves(shown) : [],
      lastMove: shown.moves.at(-1),
      checkedSquare: checkedKing(shown),
      onMove: move,
    },
  };
}

function withStop(training: Training, { mistake, loss }: Study, end: Stop["end"]): Training {
  return { ...training, stops: [...training.stops, { mistake, loss, end }] };
}

/** Um lance do livro, se a posição ainda está nele e o lance não é ruim. */
async function playBook({ game, player }: Training, candidates: readonly Candidate[]) {
  const book = await loadBook().catch(() => null);
  if (!book) return null;
  const path = game.moves.map(({ notation }) => notation);
  const reply = openingReply(book, readOwnGames(), path, player);
  const input = reply && playNotation(game, reply.move)?.moves.at(-1);
  if (!reply || !input) return null;
  const move = engineMoveOf(input);
  const mine = candidates.find((candidate) => candidate.move === move);
  const best = Math.max(...candidates.map(bestScore));
  if (!mine || winChance(best) - winChance(bestScore(mine)) > LESSON_LOSS) return null;
  return { move, testing: null, said: reply.tally && explainChoice(book, [...path, reply.move], reply.tally) };
}

function explainChoice(book: Book, path: readonly string[], { games, wins }: { games: number; wins: number }) {
  const name = nameOf(book, path);
  return `I picked ${path[path.length - 1]}${name ? `, the ${name},` : ""} on purpose. You've won ${wins} of your ${games} games against it, so let's work on that.`;
}

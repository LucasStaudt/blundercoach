"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActionButton } from "@/components/board/MatchPanel";
import { readProgress, updateProgress, useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { createGame, playNotation, type Game } from "@/core/chess/game";
import { Stockfish } from "@/core/engine/stockfish";
import type { Book } from "@/core/openings/book";
import { ownMoves } from "@/core/openings/own";
import { belongsTo, COURSES, nextQuestion, recordOpening, type Course } from "@/core/openings/training";
import { CoachChoice } from "./CoachChoice";
import { loadBook } from "./openingBook";
import { OpeningQuestion } from "./OpeningQuestion";
import { readOwnGames, useOwnGames } from "./ownGames";
import { useCoach } from "./useCoach";
import { YourOpenings } from "./YourOpenings";

const ROUND = 8;
const DEPTH = 12;

interface Round {
  course: Course;
  book: Book;
  startedAt: number;
  asked: number;
  right: number;
  /** Null quando a rodada acabou ou não há mais o que perguntar. */
  current: { game: Game; review: boolean } | null;
}

function draw(book: Book, course: Course, startedAt: number): Round["current"] {
  const games = readOwnGames();
  const question = nextQuestion(book, readProgress().openings, course, startedAt, (path) =>
    ownMoves(book, games, path, course.side),
  );
  const game = question?.path.reduce<Game | null>((played, move) => played && playNotation(played, move), createGame());
  return question && game ? { game, review: question.review } : null;
}

function newRound(book: Book, course: Course): Round {
  const startedAt = Date.now();
  return { course, book, startedAt, asked: 0, right: 0, current: draw(book, course, startedAt) };
}

/** Treino de aberturas: o treinador joga um lance, a pessoa responde, ele volta e tenta outro. */
export function OpeningRoom() {
  const coach = useCoach();
  const progress = useProgress();
  const [round, setRound] = useState<Round | null>(null);
  const games = useOwnGames();
  const [status, setStatus] = useState<"idle" | "loading" | "failed">("idle");
  const engine = useRef<Stockfish | null>(null);
  useEffect(
    () => () => {
      engine.current?.dispose();
      engine.current = null;
    },
    [],
  );

  const study = useCallback(async (fen: string) => {
    engine.current ??= Stockfish.start();
    const reader = engine.current;
    try {
      return await reader.candidates(fen, DEPTH);
    } catch (error) {
      // Um Stockfish que falhou não volta. O próximo pedido abre outro.
      if (engine.current === reader) engine.current = null;
      reader.dispose();
      throw error;
    }
  }, []);

  async function start(course: Course) {
    setStatus("loading");
    try {
      const book = await loadBook();
      setRound(newRound(book, course));
      setStatus("idle");
      window.scrollTo({ top: 0 });
    } catch {
      setStatus("failed");
    }
  }

  function finish(right: boolean, move: string) {
    if (!round?.current) return;
    const path = round.current.game.moves.map(({ notation }) => notation);
    updateProgress((current) => ({
      ...current,
      openings: recordOpening(current.openings, path, move, right, Date.now()),
    }));
    const asked = round.asked + 1;
    setRound({
      ...round,
      asked,
      right: round.right + (right ? 1 : 0),
      current: asked < ROUND ? draw(round.book, round.course, round.startedAt) : null,
    });
    window.scrollTo({ top: 0 });
  }

  if (round?.current) {
    return (
      <OpeningQuestion
        key={round.asked}
        book={round.book}
        coach={coach}
        side={round.course.side}
        game={round.current.game}
        review={round.current.review}
        games={games}
        title={`Position ${round.asked + 1} of ${ROUND}`}
        study={study}
        onDone={finish}
        onLeave={() => setRound(null)}
      />
    );
  }

  const answers = progress?.openings ?? [];
  return (
    <div className="mx-auto max-w-3xl">
      <Panel className="p-5">
        <Link href="/coach" className="text-base font-bold underline">
          Back to Coach
        </Link>
        <h1 className="mt-1 font-display text-3xl">Openings</h1>
        {round ? (
          <>
            <div className="mt-3 border-2 border-ink bg-board-light p-3">
              <strong className="block">{coach.name}</strong>
              <p>
                {round.asked === 0
                  ? "You've answered everything I have for now. Come back tomorrow and we'll go over it."
                  : `You got ${round.right} of ${round.asked} on your first try. ${
                      round.right === round.asked
                        ? "Next time I'll go deeper."
                        : "The ones you missed will come back in your next round."
                    }`}
              </p>
            </div>
            {round.asked === ROUND && (
              <ActionButton onClick={() => void start(round.course)} main>
                Another round
              </ActionButton>
            )}
            <ActionButton onClick={() => setRound(null)}>Choose another opening</ActionButton>
          </>
        ) : (
          <>
            <p className="mt-1">“{coach.openingsGreeting}”</p>
            <YourOpenings games={games} busy={status === "loading"} onPractice={(course) => void start(course)} />
            <h2 className="mt-5 font-display text-xl">What do you want to practice?</h2>
            <div className="mt-2 grid gap-4 sm:grid-cols-2">
              {(["white", "black"] as const).map((side) => (
                <section key={side} aria-label={`With ${side}`}>
                  <h3 className="text-base text-ink-soft">You play {side}</h3>
                  <ul className="mt-1 grid grid-cols-2 gap-1.5 sm:grid-cols-1">
                    {COURSES.filter((course) => course.side === side).map((course) => {
                      const known = answers.filter((answer) => belongsTo(answer, course) && answer.streak > 0).length;
                      return (
                        <li key={course.id}>
                          <button
                            type="button"
                            disabled={status === "loading"}
                            onClick={() => void start(course)}
                            className="flex min-h-12 w-full flex-wrap items-center justify-between gap-x-3 border-2 border-ink px-3 py-1 text-left leading-tight hover:bg-board-light"
                          >
                            <strong>{course.name}</strong>
                            {known > 0 && <span className="text-base">{known} learned</span>}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
            <p role="alert" className="mt-3 font-bold empty:hidden">
              {status === "failed" && "We couldn't load the openings. Check your connection and try again."}
            </p>
            <details className="mt-4">
              <summary className="font-bold">Change your coach</summary>
              <CoachChoice openings />
            </details>
            <p className="mt-3 text-base text-ink-soft">
              Opening names from the{" "}
              <a href="https://github.com/lichess-org/chess-openings" className="underline">
                Lichess openings list
              </a>
              . How often each move is played and wins comes from about 13,000 Lichess games between players of similar
              strength, most of them rated 1200 to 2000.
            </p>
          </>
        )}
      </Panel>
    </div>
  );
}

"use client";

import Link from "next/link";
import { PieceIcon } from "@/components/board/PieceIcon";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { GameBoard } from "@/components/board/GameBoard";
import type { Game } from "@/core/chess/game";
import { ActionButton } from "@/components/board/MatchPanel";
import { GameShell } from "@/components/layout/GameShell";
import { RatingBox, StartingPoint } from "@/components/play/PlayerRating";
import { takeReview } from "@/components/play/finishedGames";
import { updateProgress, useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { findLessons, type Mistake } from "@/core/coach/analysis";
import { recordForm } from "@/core/progress/form";
import { gameId, rankKinds, recordAnswer, recordReading } from "@/core/coach/habits";
import { answerMistake, keepOwnGames, keepSlips, ownGame } from "@/core/coach/notebook";
import { Stockfish } from "@/core/engine/stockfish";
import { CoachChoice } from "./CoachChoice";
import { GamePicker, pickFinished, type PickedGame } from "./GamePicker";
import { Habits } from "./Habits";
import { Lesson } from "./Lesson";
import { updateNotebook } from "./notebookStore";
import { TodayCard } from "./TodayCard";
import { useCoach } from "./useCoach";
import { WhatIKnow } from "./WhatIKnow";

/** Um erro e a partida de onde ele veio. */
interface Exercise {
  mistake: Mistake;
  picked: PickedGame;
  id: string;
}

type Stage =
  | { name: "picking"; failed?: boolean }
  | { name: "reading"; games: PickedGame[]; share: number }
  /** Leu várias partidas: mostra o que se repete antes de praticar. */
  | { name: "found"; games: PickedGame[]; exercises: Exercise[] }
  | { name: "lessons"; games: PickedGame[]; exercises: Exercise[]; index: number; corrected?: Game; firstTry: number };

/** Quantas posições praticar depois de ler várias partidas. */
const PRACTICE = 5;

/** O treinador: escolher quem fala e as partidas, ver os piores erros e refazer cada um. */
export function CoachRoom() {
  const coach = useCoach();
  const [stage, setStage] = useState<Stage>({ name: "picking" });
  const progress = useProgress();

  const engine = useRef<Stockfish | null>(null);
  // Sair da página no meio da leitura cancela, e ela volta na escolha da partida.
  useEffect(
    () => () => {
      engine.current?.dispose();
      engine.current = null;
      setStage((current) => (current.name === "reading" ? { name: "picking" } : current));
    },
    [],
  );

  async function read(games: PickedGame[]) {
    setStage({ name: "reading", games, share: 0 });
    window.scrollTo({ top: 0 });
    const reader = Stockfish.start();
    engine.current = reader;
    const found: Exercise[][] = [];
    try {
      // A lista vem da mais nova para a mais velha, e o histórico guarda na ordem em que foram jogadas.
      for (const picked of [...games].reverse()) {
        const { mistakes, form } = await findLessons(reader, picked.game, picked.player, (share) =>
          setStage((current) =>
            current.name === "reading" ? { ...current, share: (found.length + share) / games.length } : current,
          ),
        );
        if (engine.current !== reader) return;
        const id = gameId(picked.game, picked.player);
        updateProgress((current) => ({
          ...current,
          coach: recordReading(current.coach, id, mistakes, Date.now()),
          // Com ajuda, os lances não são só da pessoa.
          form: picked.helped ? current.form : recordForm(current.form, { id, at: Date.now(), ...form }),
        }));
        const { outcome } = picked;
        updateNotebook((notebook) => {
          const kept = keepSlips(notebook, id, mistakes, new Date(), false);
          if (picked.helped || !outcome) return kept;
          return keepOwnGames(kept, [ownGame(id, picked.game, picked.player, outcome, picked.at ?? Date.now())]);
        });
        found.push(mistakes.map((mistake) => ({ mistake, picked, id })));
      }
      if (games.length > 1) setStage({ name: "found", games, exercises: choosePractice(found) });
      else setStage({ name: "lessons", games, exercises: found[0], index: 0, firstTry: 0 });
    } catch {
      if (engine.current === reader) setStage({ name: "picking", failed: true });
    } finally {
      reader.dispose();
    }
  }

  // Quem vem do fim de uma partida já encontra o treinador lendo ela.
  const openReview = useEffectEvent(() => {
    const finished = takeReview();
    if (finished) void read([pickFinished(finished)]);
  });
  useEffect(() => {
    const timer = setTimeout(openReview, 0);
    return () => clearTimeout(timer);
  }, []);

  function stop() {
    const reader = engine.current;
    engine.current = null;
    reader?.dispose();
    setStage({ name: "picking" });
  }

  function answer({ mistake, id }: Exercise, solved: boolean, helped: boolean) {
    updateNotebook((notebook) => answerMistake(notebook, id, mistake.ply, solved, new Date()));
    updateProgress((current) => ({
      ...current,
      coach: recordAnswer(current.coach, id, mistake, solved, current.rating?.value ?? null, Date.now(), helped),
    }));
  }

  const memory = progress?.coach;
  if (stage.name === "lessons" && stage.index < stage.exercises.length) {
    const { games, exercises, index } = stage;
    const exercise = exercises[index];
    return (
      <Lesson
        key={index}
        mistake={exercise.mistake}
        coach={coach}
        player={exercise.picked.player}
        title={`Mistake ${index + 1} of ${exercises.length}`}
        source={games.length > 1 ? exercise.picked.title : undefined}
        isLast={index === exercises.length - 1}
        rated={Boolean(memory?.rating ?? progress?.rating)}
        onDone={(solved, helped, corrected) => {
          answer(exercise, solved, helped);
          setStage({ ...stage, corrected, index: index + 1, firstTry: stage.firstTry + (solved ? 1 : 0) });
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  const only = stage.name !== "picking" && stage.games.length === 1 ? stage.games[0] : null;
  const panel = (
    <Panel className="p-5">
      <h1 className="font-display text-3xl">Coach</h1>
      {stage.name === "picking" && (
        <>
          <div className="mt-3 grid gap-4 md:grid-cols-[1.25fr_1fr]">
            <div className="rounded-xl bg-sky-50 px-4 pb-4">
              <CoachChoice />
              {stage.failed && (
                <p role="alert" className="mt-3 rounded-lg bg-sun p-3 font-bold">
                  We couldn&apos;t read that game. Please try again.
                </p>
              )}
            </div>
            <div className="flex flex-col justify-center rounded-xl bg-linear-to-br from-[#f4f1ff] to-[#e9e5fb] p-5 md:px-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-2xl">Train with your coach</h2>
                <div aria-hidden className="flex shrink-0 items-end -space-x-4">
                  <PieceIcon piece="n" className="size-14 -scale-x-100 -rotate-6 drop-shadow-sm" />
                  <PieceIcon piece="p" className="size-9 drop-shadow-sm [&_path]:fill-amberlight" />
                </div>
              </div>
              <p className="mt-2 leading-snug text-ink-soft">
                When you miss a move, your coach pauses the game, explains why and lets you try again.
              </p>
              <Link href="/coach/game" className="action-main mt-5">Start training</Link>
              <Link href="/coach/past" className="text-link mx-auto mt-1 text-lagoon">Play your past self</Link>
            </div>
          </div>
          {memory && <WhatIKnow coach={memory} />}
          <div className="mt-6 grid gap-6 border-t border-ink/10 pt-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:gap-8">
            <GamePicker onPick={(picked) => void read([picked])} onPickAll={(picked) => void read(picked)} />
            <div className="grid content-start gap-6 max-md:order-first">
              <TodayCard />
              <section className="rounded-xl bg-mist p-4">
                <h2 className="font-display text-xl">Train your openings</h2>
                <p className="mt-1">
                  {coach.name} plays a move, you answer, and you see how it goes for you and for everyone else.
                </p>
                <Link
                  href="/coach/openings"
                  className="action-quiet mt-3"
                >
                  Choose an opening
                </Link>
              </section>
            </div>
          </div>
        </>
      )}
      {stage.name === "reading" && (
        <div className="mt-3">
          <p>
            {coach.name} is looking at your {only ? "game" : `${stage.games.length} games`}…
          </p>
          <progress
            value={stage.share}
            max={1}
            aria-label="Reading your games"
            className="mt-2 h-4 w-full accent-ground"
          />
          <ActionButton onClick={stop}>Cancel</ActionButton>
        </div>
      )}
      {stage.name === "found" && memory && (
        <>
          <Habits coach={memory} />
          {stage.exercises.length > 0 && (
            <ActionButton onClick={() => setStage({ ...stage, name: "lessons", index: 0, firstTry: 0 })} main>
              {stage.exercises.length === 1 ? "Practice one position" : `Practice ${stage.exercises.length} positions`}
            </ActionButton>
          )}
          <ActionButton onClick={stop}>Choose another game</ActionButton>
        </>
      )}
      {stage.name === "lessons" && (
        <div className="mt-3">
          <div className="note">
            <strong className="block">{coach.name}</strong>
            <p>{stage.exercises.length === 0 ? coach.clean : summary(stage.firstTry, stage.exercises.length)}</p>
          </div>
          {memory?.rating && (
            <RatingBox title="Your coach rating" rating={memory.rating}>
              From the positions you try
            </RatingBox>
          )}
          {progress && !progress.rating && !memory?.rating && stage.exercises.length > 0 && (
            <StartingPoint>
              This sets your starting rating, here and in Play. From then on, each new position you try will count.
            </StartingPoint>
          )}
          <ActionButton onClick={stop} main>
            Choose another game
          </ActionButton>
          <Link href="/road-to-gm/nemesis" className="text-link mt-2">Try your side quest or face Victor</Link>
        </div>
      )}
    </Panel>
  );
  // Sem uma partida só para mostrar, o tabuleiro não teria o que dizer.
  if (!only) return <div className="mx-auto max-w-5xl">{panel}</div>;
  return (
    <GameShell
      board={<GameBoard fen={stage.name === "lessons" && stage.corrected ? stage.corrected.fen : only.game.fen} orientation={only.player} moves={[]} onMove={() => {}} />}
      panel={panel}
    />
  );
}

/** Os erros do tipo que mais se repete vêm primeiro. */
function choosePractice(games: Exercise[][]): Exercise[] {
  const order = rankKinds(games.map((exercises) => exercises.map(({ mistake }) => mistake.fact.kind)));
  const all = games.flat();
  return order.flatMap(({ kind }) => all.filter(({ mistake }) => mistake.fact.kind === kind)).slice(0, PRACTICE);
}

function summary(firstTry: number, total: number) {
  const mistakes = total === 1 ? "the only big mistake" : total === 2 ? "both mistakes" : `all ${total} mistakes`;
  if (firstTry === total) return `You fixed ${mistakes} on your first try. Now do it in your next game.`;
  return `You worked through ${mistakes} and got ${firstTry} right on your first try. Look for the same patterns in your next game.`;
}

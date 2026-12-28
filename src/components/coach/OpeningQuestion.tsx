"use client";

import { useEffect, useRef, useState } from "react";
import { GameBoard } from "@/components/board/GameBoard";
import { ActionButton } from "@/components/board/MatchPanel";
import { GameShell } from "@/components/layout/GameShell";
import { Panel } from "@/components/ui/Panel";
import { engineMoveOf, legalMoves, parseEngineMove, playMove, type Color, type Game, type MoveInput } from "@/core/chess/game";
import { ideaOfMove } from "@/core/coach/hints";
import type { Coach } from "@/core/coach/voices";
import type { Candidate } from "@/core/engine/sight";
import { commonMoves, isKnown, nameOf, popularityOf, type Book } from "@/core/openings/book";
import { familyOf, ideaOf } from "@/core/openings/ideas";
import { bestOf, judge } from "@/core/openings/judge";
import type { OwnGame } from "@/core/coach/notebook";
import { ownMoves } from "@/core/openings/own";
import { HelpSteps } from "./HelpSteps";
import { OpeningStats, percent } from "./OpeningStats";
import { lineText } from "./YourOpenings";

/** Tempo para ver a posição antes de o treinador jogar. */
const LOOK_BACK_MS = 700;

interface OpeningQuestionProps {
  book: Book;
  coach: Coach;
  side: Color;
  /** A posição na vez da pessoa, com os lances que levaram a ela. O último é o do treinador. */
  game: Game;
  review: boolean;
  /** As partidas da própria pessoa, para mostrar como cada lance foi com ela. */
  games: readonly OwnGame[];
  title: string;
  /** Pede ao Stockfish a nota de todos os lances de uma posição. */
  study: (fen: string) => Promise<Candidate[]>;
  onDone: (right: boolean, move: string) => void;
  onLeave: () => void;
}

type Step =
  | { name: "watching" }
  | { name: "asking" }
  | { name: "checking"; after: Game }
  | { name: "missed"; text: string }
  | { name: "answered"; after: Game; found: boolean }
  | { name: "failed" };

/** Uma posição de abertura: o treinador joga, a pessoa responde. */
export function OpeningQuestion(props: OpeningQuestionProps) {
  const { book, coach, side, game, review, games, title, study, onDone, onLeave } = props;
  const [step, setStep] = useState<Step>({ name: "watching" });
  const [misses, setMisses] = useState(0);
  const [hints, setHints] = useState(0);
  const [helped, setHelped] = useState(false);
  /** A casa da peça que a segunda dica aponta. */
  const [pointed, setPointed] = useState<string | null>(null);
  const studied = useRef<Promise<Candidate[]> | null>(null);
  const alive = useRef(false);
  const [before] = useState(() => ({ ...game, moves: game.moves.slice(0, -1) }));

  useEffect(() => {
    alive.current = true;
    // A análise corre enquanto a pessoa pensa, para a resposta sair na hora.
    studied.current = study(game.fen);
    studied.current.catch(() => {});
    const timer = setTimeout(
      () =>
        setStep((current) =>
          current.name === "watching" || current.name === "checking" ? { name: "asking" } : current,
        ),
      LOOK_BACK_MS,
    );
    return () => {
      alive.current = false;
      clearTimeout(timer);
    };
  }, [game, study]);

  const path = game.moves.map(({ notation }) => notation);
  const theirs = path[path.length - 1];
  const name = nameOf(book, path);
  const isNew = name !== null && familyOf(name) !== familyOf(nameOf(book, path.slice(0, -1)) ?? "");
  const idea = isNew ? ideaOf(name) : null;

  async function attempt(input: MoveInput) {
    const after = playMove(game, input);
    if (!after || !studied.current) return;
    setStep({ name: "checking", after });
    try {
      const candidates = await studied.current;
      if (!alive.current) return;
      const played = engineMoveOf(input);
      const notation = after.moves[after.moves.length - 1].notation;
      const verdict = judge(game.fen, candidates, played, isKnown(book, [...path, notation]));
      if (verdict.right) {
        setStep({ name: "answered", after, found: true });
      } else {
        setMisses((count) => count + 1);
        setStep({ name: "missed", text: coach.explain(verdict.fact) });
      }
    } catch {
      if (alive.current) setStep({ name: "failed" });
    }
  }

  /** O lance que o treinador mostraria. De preferência um com nome, que rende assunto adiante. */
  function pickAnswer(candidates: readonly Candidate[]) {
    const moves = legalMoves(game).map((move) => playMove(game, move)!);
    const known = commonMoves(book, path)
      .filter((san) => isKnown(book, [...path, san]))
      .map((san) => moves.find((after) => lastOf(after).notation === san))
      .find((after) => after && judge(game.fen, candidates, engineMoveOf(lastOf(after)), false).right);
    return known ?? playMove(game, parseEngineMove(bestOf(candidates).move));
  }

  async function help(kind: "hint" | "show") {
    if (!studied.current) return;
    setHelped(true);
    try {
      const after = pickAnswer(await studied.current);
      if (!alive.current || !after) return;
      const idea = ideaOfMove(game.fen, engineMoveOf(lastOf(after)));
      if (kind === "show") return setStep({ name: "answered", after, found: false });
      setHints(hints + 1);
      setPointed(hints === 0 ? null : idea.from);
      setStep({
        name: "missed",
        text: hints === 0 ? coach.hint(idea) : `It's this ${idea.piece}. Where should it go?`,
      });
    } catch {
      if (alive.current) setStep({ name: "failed" });
    }
  }

  function retry() {
    studied.current = study(game.fen);
    studied.current.catch(() => {});
    setStep({ name: "asking" });
  }

  const met = ownMoves(book, games, path.slice(0, -1), side).get(theirs);
  const share = popularityOf(book, path.slice(0, -1), side).find(({ move }) => move === theirs)?.share;
  const waiting = step.name === "asking" || step.name === "missed";
  const shown =
    step.name === "watching" ? before : step.name === "checking" || step.name === "answered" ? step.after : game;
  const answer = step.name === "answered" ? step.after.moves[step.after.moves.length - 1].notation : "";
  const reached = step.name === "answered" ? nameOf(book, [...path, answer]) : null;
  return (
    <GameShell
      board={
        <GameBoard
          fen={step.name === "watching" ? before.fen : shown.fen}
          orientation={side}
          moves={waiting ? legalMoves(game) : []}
          lastMove={shown.moves[shown.moves.length - 1]}
          onMove={(move) => void attempt(move)}
          hint={waiting && pointed ? [pointed] : []}
          arrow={step.name === "answered" && !step.found ? lastOf(step.after) : null}
        />
      }
      panel={
        <Panel className="p-5">
          <p className="text-base text-ink-soft">
            {title}
            {review && ", one you've seen before"}
          </p>
          <h1 className="font-display text-2xl leading-tight">{name ?? "Your move"}</h1>
          <p className="mt-1 text-base">{lineText(path)}</p>
          <div aria-live="polite" className="mt-3 border-2 md:min-h-28 border-ink bg-board-light p-3">
            <strong className="block">{coach.name}</strong>
            {step.name === "watching" && <p>Watch my move…</p>}
            {step.name === "checking" && <p>Let me look at that…</p>}
            {step.name === "asking" && (
              <p>
                I play {theirs}
                {share !== undefined && `, the choice in ${percent(share)} of games`}.{" "}
                {met && (met.games === 1 ? "You've met it once. " : `You've met it ${met.games} times and won ${met.wins}. `)}
                {idea} What do you play?
              </p>
            )}
            {step.name === "missed" && <p>{step.text}</p>}
            {step.name === "answered" && (
              <p>
                {step.found
                  ? `${coach.right} `
                  : `${answer} is a good answer here. ${coach.reason(ideaOfMove(game.fen, engineMoveOf(lastOf(step.after))))} `}
                {reached && reached !== name
                  ? `${step.found ? `${answer} is` : "It's"} part of the ${reached}.`
                  : step.found && !isKnown(book, [...path, answer])
                    ? "It's sound, though not one of the well-known lines."
                    : ""}
              </p>
            )}
            {step.name === "failed" && <p>I couldn&apos;t check that move. Let&apos;s try once more.</p>}
          </div>
          {step.name === "answered" && (
            <OpeningStats moves={popularityOf(book, path, side)} side={side} answer={answer} own={ownMoves(book, games, path, side)} />
          )}
          {step.name === "failed" && (
            <ActionButton onClick={retry} main>
              Try again
            </ActionButton>
          )}
          {waiting && (
            <HelpSteps
              hints={hints}
              onHint={() => void help("hint")}
              onShow={() => void help("show")}
              helped={helped}
              cost="With help, this position comes back in your next round."
            />
          )}
          {step.name === "answered" && (
            <div ref={bringIntoView} className="scroll-mb-24">
              <ActionButton onClick={() => onDone(step.found && misses === 0 && !helped, answer)} main>
                Next
              </ActionButton>
            </div>
          )}
          <ActionButton onClick={onLeave}>Stop training</ActionButton>
        </Panel>
      }
    />
  );
}

/** No celular o botão nasce atrás do menu de baixo, então a página desce só o que falta. */
function bringIntoView(element: HTMLElement | null) {
  element?.scrollIntoView({ block: "nearest" });
}

const lastOf = (game: Game) => game.moves[game.moves.length - 1];

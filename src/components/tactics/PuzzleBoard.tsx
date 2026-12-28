"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { GameBoard } from "@/components/board/GameBoard";
import { ActionButton } from "@/components/board/MatchPanel";
import { HelpSteps, MAX_HINTS } from "@/components/coach/HelpSteps";
import { useCoach } from "@/components/coach/useCoach";
import { GameShell } from "@/components/layout/GameShell";
import { signed } from "@/components/play/gameText";
import { Panel } from "@/components/ui/Panel";
import { StickyAction } from "@/components/ui/StickyAction";
import { checkedKing, engineMoveOf, gameFrom, legalMoves, parseEngineMove, rewind, type Game, type MoveInput } from "@/core/chess/game";
import { ideaOfMove } from "@/core/coach/hints";
import {
  answerOf,
  judgeMove,
  openPuzzle,
  sideOf,
  storyOf,
  type Call,
  type Puzzle,
  type Verdict,
} from "@/core/tactics/puzzle";
import { GhostIcon, RealIcon } from "./CallIcons";
import { LineViewer } from "./LineViewer";
import { THEME_TEXT } from "./themeText";

const REPLY_MS = 600;

type End = Exclude<Verdict["kind"], "go-on"> | "shown";

type Step =
  | { name: "calling" }
  | { name: "moving" }
  /** O adversário vai responder no meio do golpe. */
  | { name: "replying"; next: Game }
  | { name: "done"; end: End; found: boolean; played: string | null };

interface PuzzleBoardProps {
  puzzle: Puzzle;
  daily?: boolean;
  final?: boolean;
  /** O que a resposta fez com o rating, depois que ela foi guardada. */
  change: { before: number; after: number } | null;
  score: string;
  onAnswer: (call: Call, right: boolean, helped: boolean) => void;
  onNext: () => void;
  onLeave: () => void;
}

/** Uma posição: a pessoa diz se há golpe, joga, e depois vê o que havia ali. */
export function PuzzleBoard({ puzzle, daily, final, change, score, onAnswer, onNext, onLeave }: PuzzleBoardProps) {
  const coach = useCoach();
  const [opened] = useState(() => openPuzzle(puzzle));
  const [game, setGame] = useState(opened);
  const [step, setStep] = useState<Step>({ name: "calling" });
  const [call, setCall] = useState<Call | null>(null);
  const [hints, setHints] = useState(0);
  const [story] = useState(() => gameFrom(storyOf(puzzle).map(parseEngineMove), opened.fen)!);
  const [shown, setShown] = useState(0);
  const side = sideOf(puzzle);

  useEffect(() => {
    if (step.name !== "replying") return;
    const timer = setTimeout(
      () => {
        setGame(step.next);
        setStep({ name: "moving" });
      },
      REPLY_MS,
    );
    return () => clearTimeout(timer);
  }, [step]);

  function choose(chosen: Call) {
    setCall(chosen);
    setStep({ name: "moving" });
  }

  function attempt(input: MoveInput) {
    if (!call) return;
    const verdict = judgeMove(puzzle, call, game, input);
    if (!verdict) return;
    setGame(verdict.after);
    if (verdict.kind === "go-on") return setStep({ name: "replying", next: verdict.game });
    const played = verdict.after.moves[verdict.after.moves.length - 1].notation;
    finish({ name: "done", end: verdict.kind, found: verdict.kind === "bad-call" && verdict.found, played });
  }

  function finish(done: Extract<Step, { name: "done" }>) {
    if (puzzle.kind === "ghost" && (!done.played || done.played === story.moves[0].notation)) setShown(1);
    setStep(done);
    // Quem acertou já viu o golpe no tabuleiro. Um fantasma sempre merece ser visto.
    const right = done.end === "right";
    onAnswer(call ?? puzzle.kind, right, hints > 0 || done.end === "shown");
  }

  const done = step.name === "done" ? step : null;
  const viewing = done && shown > 0 ? rewind(story, shown) : null;
  const board = viewing ?? game;
  const answer = parseEngineMove(answerOf(puzzle, done || step.name === "replying" ? opened : game));
  const idea = ideaOfMove(done || step.name === "replying" ? opened.fen : game.fen, engineMoveOf(answer));
  const started = game.moves.length > 1;

  return (
    <GameShell
      strip={
        <p className="flex min-h-11 items-center justify-between gap-2 border-2 border-ink bg-paper px-3 font-display leading-tight">
          {side === "white" ? "White" : "Black"} to move
          <span className="font-sans text-base font-bold">{done || daily ? score : call ? "Your move" : "Real or ghost?"}</span>
        </p>
      }
      board={
        <GameBoard
          fen={board.fen}
          orientation={side}
          moves={step.name === "moving" ? legalMoves(game) : []}
          lastMove={board === opened ? undefined : board.moves.at(-1)}
          arrow={done && puzzle.kind === "ghost" && shown === 1 ? story.moves[1] : null}
          checkedSquare={checkedKing(board)}
          hint={step.name === "moving" && hints === MAX_HINTS ? [idea.from] : []}
          onMove={attempt}
        />
      }
      panel={
        <Panel className="p-5">
          <p className="text-base text-ink-soft max-md:hidden">{score}</p>
          {!done && (
            <>
              <h1 className="font-display text-2xl leading-tight max-md:sr-only">
                {side === "white" ? "White" : "Black"} to move
              </h1>
              <p aria-live="polite" className={`mt-1 max-md:mt-0 ${call ? "" : "max-md:sr-only"}`}>
                {step.name === "moving" || step.name === "replying"
                  ? prompt(call!, started)
                  : "Is there a winning move here, or is it a ghost?"}
              </p>
            </>
          )}
          {step.name === "calling" && (
            <div className="mt-3 grid grid-cols-2 gap-2 max-md:mt-0">
              <CallButton icon={<RealIcon className="size-12 shrink-0 md:size-16" />} onClick={() => choose("real")}>
                It&apos;s real
              </CallButton>
              <CallButton icon={<GhostIcon className="size-12 shrink-0 md:size-16" />} onClick={() => choose("ghost")}>
                It&apos;s a ghost
              </CallButton>
            </div>
          )}
          {step.name === "moving" && !started && (
            <ActionButton
              onClick={() => {
                setCall(null);
                setStep({ name: "calling" });
              }}
            >
              Change my call
            </ActionButton>
          )}
          {hints > 0 && !done && (
            <div aria-live="polite" className="mt-3 border-2 border-ink bg-board-light p-3">
              <strong className="block">{coach.name}</strong>
              <p>
                {puzzle.kind === "real" ? "It's real. " : "It's a ghost. "}
                {hints === MAX_HINTS
                  ? `Move this ${idea.piece}.${step.name === "calling" ? " Make your call, and I'll point at it." : ""}`
                  : puzzle.kind === "real"
                    ? coach.hint(idea)
                    : "Look for a calm move that keeps all your pieces safe."}
              </p>
            </div>
          )}
          {!done && (
            <HelpSteps
              hints={hints}
              onHint={() => setHints(hints + 1)}
              onShow={() => finish({ name: "done", end: "shown", found: false, played: null })}
              helped={hints > 0}
              cost={daily ? "With help, this position scores zero." : "With help, this position won't change your rating."}
            />
          )}
          {done && (
            <>
              <Ending puzzle={puzzle} end={done.end} found={done.found} played={done.played} />
              <p aria-live="polite" className="mt-2 text-base">
                {daily ? "Daily Five · Unrated" : change
                  ? `Tactics rating: ${change.after} (${signed(change.after - change.before)})`
                  : "You used help, so your rating stays the same."}
              </p>
              <div className="mt-3 border-2 border-ink bg-board-light p-3">
                <strong className="block">{coach.name}</strong>
                {puzzle.kind === "ghost" && <p className="mb-2 font-bold">{refutation(story)}</p>}
                <p>
                  {puzzle.kind === "real"
                    ? `${story.moves[0].notation} was the move. ${coach.reason(idea)}`
                    : `${notationOf(opened, puzzle.sound[0])} is a good move here. ${coach.reason(idea)}`}
                </p>
              </div>
              <LineViewer
                title={puzzle.kind === "real" ? "See how it works" : "See why it fails"}
                line={story}
                shown={shown}
                onShow={setShown}
              />
            </>
          )}
          <ActionButton onClick={onLeave}>{done ? "Stop here" : "Leave"}</ActionButton>
          {done && (
            <StickyAction>
              <ActionButton onClick={onNext} main>
                {final ? "See my score" : "Next position"}
              </ActionButton>
            </StickyAction>
          )}
        </Panel>
      }
    />
  );
}

function prompt(call: Call, started: boolean) {
  if (call === "ghost") return "A ghost, you say. Then play a safe move.";
  return started ? "Good so far. Keep going." : "It's real, you say. Play the winning move.";
}

function CallButton({ icon, onClick, children }: { icon: ReactNode; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1 border-4 border-ink bg-paper px-1 py-1 text-left font-display text-base md:flex-col md:py-3 md:text-center md:text-lg leading-tight hover:bg-gold"
    >
      {icon}
      {children}
    </button>
  );
}

interface EndingProps {
  puzzle: Puzzle;
  end: End;
  found: boolean;
  played: string | null;
}

/** O que havia na posição e como a pessoa se saiu. */
function Ending({ puzzle, end, found, played }: EndingProps) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // No celular, o resultado nasce abaixo do tabuleiro.
    box.current?.scrollIntoView({ block: "nearest" });
  }, []);
  const Icon = puzzle.kind === "real" ? RealIcon : GhostIcon;
  return (
    <div
      ref={box}
      role="status"
      className={`mt-2 scroll-mb-44 border-2 border-ink p-3 ${end === "right" ? "bg-gold" : ""}`}
    >
      <div className="flex items-center gap-3">
        <Icon className="size-16 shrink-0" />
        <h1 className="font-display text-2xl leading-tight">{headline(puzzle, end)}</h1>
      </div>
      <p className="mt-2 leading-snug">{explain(puzzle, end, found, played)}</p>
    </div>
  );
}

function headline(puzzle: Puzzle, end: End) {
  if (end === "right") return puzzle.kind === "real" ? "You found it!" : "Ghost spotted!";
  if (end === "bad-move") return "Right call, wrong move";
  return puzzle.kind === "real" ? "It was real" : "It was a ghost";
}

function explain(puzzle: Puzzle, end: End, found: boolean, played: string | null) {
  if (puzzle.kind === "real") {
    const { name, text } = THEME_TEXT[puzzle.theme];
    const about = `${name}: ${lower(text)}`;
    if (end === "bad-call") {
      return found
        ? `You played the winning move without believing in it! ${about}`
        : `There was a winning move, and it got away. ${about}`;
    }
    return end === "bad-move" ? `There was something, but ${played} isn't it. ${about}` : about;
  }
  const bait = notationOf(openPuzzle(puzzle), puzzle.line[0]);
  if (!puzzle.fooled) return "Practice variation. The tempting " + bait + " fails. Check the reply below.";
  const fooled = `In the real game, someone rated ${puzzle.fooled} on Lichess went for ${bait}, and it didn't work.`;
  if (end === "bad-call") {
    return played === bait
      ? `You're in good company: in the real game, someone rated ${puzzle.fooled} on Lichess played ${bait} too.`
      : `${played} doesn't win anything here. ${fooled}`;
  }
  return end === "bad-move" ? `There was nothing to win, but ${played} gives something away. ${fooled}` : fooled;
}

const lower = (text: string) => text[0].toLowerCase() + text.slice(1);
const notationOf = (game: Game, move: string) => gameFrom([parseEngineMove(move)], game.fen)!.moves[0].notation;

function refutation(story: Game) {
  const [bait, reply] = story.moves;
  if (!reply) return "Check the line below.";
  const piece = ideaOfMove(rewind(story,1).fen, engineMoveOf(reply)).piece;
  const why = bait.to === reply.to && reply.notation.includes("x")
    ? "The " + piece + " on " + reply.from + " can capture on " + reply.to + "."
    : "The " + piece + " on " + reply.from + " answers with " + reply.notation + ".";
  return "After " + bait.notation + " — " + why;
}

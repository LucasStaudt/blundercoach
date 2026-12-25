"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { GameShell } from "@/components/layout/GameShell";
import { PlaySetup, type ColorChoice } from "@/components/play/PlaySetup";
import { ReportCard, type GameReport } from "@/components/play/PlayerRating";
import { keepFinishedGame } from "@/components/play/finishedGames";
import { HelpButtons } from "@/components/play/HelpButtons";
import { readMatch, saveMatch, useSavedMatch, type SavedMatch } from "@/components/play/savedMatch";
import { readProgress, updateProgress, useProgress } from "@/components/play/useProgress";
import type { TimeControl } from "@/core/chess/clock";
import { outcomeOf, resultOf, type Color, type Game, type GameResult, type Outcome } from "@/core/chess/game";
import { nearestLevel, type Level } from "@/core/engine/levels";
import { reviewGame } from "@/core/engine/review";
import { marksFor } from "@/core/progress/marks";
import { recordGame, recordMarks } from "@/core/progress/progress";
import { GameBoard } from "./GameBoard";
import { ActionButton, MatchPanel, MatchStrip, TurnStatus } from "./MatchPanel";
import { useMatch, type MatchPhase } from "./useMatch";

export function PlayGame() {
  const [choice, setChoice] = useState<ColorChoice>("white");
  const [control, setControl] = useState<TimeControl | null>(null);
  const progress = useProgress();
  const [chosen, setLevel] = useState<Level | null>(null);
  // Sem escolha, sugere o adversário mais parecido com a pessoa.
  const level = chosen ?? nearestLevel(progress?.rating?.value ?? 0);
  const saved = useSavedMatch();
  const [report, setReport] = useState<GameReport | null>(null);
  const match = useMatch({ opponent: level.sight, judge: outcomeOf, onEnd: finish });
  const { phase, player, game, playing, myTurn, round, helped, clock } = match;

  useEffect(() => {
    if (playing && game.moves.length > 0) saveMatch({ level, player, game, helped, clock });
  }, [playing, level, player, game, helped, clock]);

  function finish(ended: Game, side: Color, outcome: Outcome) {
    saveMatch(null);
    // Desistir antes do primeiro lance não é uma partida.
    if (ended.moves.length < 2) return;
    keepFinishedGame({ at: Date.now(), level: level.id, player: side, outcome, game: ended });
    const { helped } = match;
    const won = outcome === "win";
    const before = readProgress().rating;
    updateProgress((current) => {
      const rated = helped ? current : recordGame(current, level, outcome, Date.now());
      return won ? recordMarks(rated, level.id, 1) : rated;
    });
    const after = readProgress().rating;
    const fresh: GameReport = {
      rating: before && after && !helped ? { before: Math.round(before.value), after: Math.round(after.value) } : null,
      helped,
      won,
      mistakes: null,
      reviewFailed: false,
    };
    setReport(fresh);
    if (!won || helped) return;
    // Só atualiza a tela se ela ainda mostrar esta partida.
    const show = (change: Partial<GameReport>) =>
      setReport((shown) => (shown === fresh ? { ...fresh, ...change } : shown));
    reviewGame(ended, side).then(
      (mistakes) => {
        updateProgress((current) => recordMarks(current, level.id, marksFor(mistakes)));
        show({ mistakes });
      },
      () => show({ reviewFailed: true }),
    );
  }

  function resume(found: SavedMatch) {
    setReport(null);
    setLevel(found.level);
    match.resume(found);
  }

  function start() {
    setLevel(level);
    setReport(null);
    // Trocar uma partida pela metade por outra conta como desistir dela.
    const left = readMatch();
    if (left && !left.helped && left.game.moves.length > 1) {
      updateProgress((current) => recordGame(current, left.level, "loss", Date.now()));
    }
    saveMatch(null);
    match.begin(choice === "random" ? (Math.random() < 0.5 ? "white" : "black") : choice, control);
  }

  const headline = match.outcome ? HEADLINES[match.outcome] : "Game over";
  return (
    <GameShell
      phone={phase === "setup" ? "panel-only" : "board-first"}
      strip={phase !== "setup" && <MatchStrip match={match} name={level.name} result={headline} />}
      board={
        <GameBoard
          key={round}
          {...match.board}
          orientation={phase === "setup" ? (choice === "black" ? "black" : "white") : player}
        />
      }
      panel={
        phase === "setup" ? (
          <PlaySetup
            level={level}
            choice={choice}
            progress={progress}
            saved={saved}
            control={control}
            onControl={setControl}
            onResume={resume}
            onLevel={setLevel}
            onChoice={setChoice}
            onStart={start}
          />
        ) : (
          <MatchPanel
            match={match}
            next={
              <ActionButton onClick={start} main>
                Play again
              </ActionButton>
            }
            title={playing ? level.name : headline}
            subtitle={
              playing ? `Estimated rating: about ${level.rating}` : `You against ${level.name}, about ${level.rating}`
            }
            status={
              <Status result={resultOf(game)} phase={phase} outcome={match.outcome} player={player} myTurn={myTurn} />
            }
          >
            {report && !playing && <ReportCard report={report} />}
            {playing ? (
              <HelpButtons key={round} match={match} rated={progress?.rating != null} />
            ) : (
              <>
                {game.moves.length > 1 && (
                  <Link
                    href="/coach"
                    className="mt-4 flex min-h-12 items-center justify-center border-2 border-ink px-4 font-bold hover:bg-board-light"
                  >
                    Review with your coach
                  </Link>
                )}
                <ActionButton onClick={match.reset}>Change opponent</ActionButton>
              </>
            )}
          </MatchPanel>
        )
      }
    />
  );
}

const HEADLINES: Record<Outcome, string> = { win: "You won!", loss: "You lost", draw: "Draw" };

const DRAWS: Record<Exclude<GameResult["kind"], "playing" | "checkmate">, string> = {
  stalemate: "Stalemate: no legal moves.",
  repetition: "The same position came up three times.",
  "fifty-moves": "50 moves without a capture or a pawn move.",
  "insufficient-material": "Not enough pieces to checkmate.",
};

interface StatusProps {
  result: GameResult;
  phase: MatchPhase;
  outcome: Outcome | null;
  player: Color;
  myTurn: boolean;
}

function Status({ result, phase, outcome, player, myTurn }: StatusProps) {
  if (phase === "flagged") {
    return (
      <p className="border-2 border-ink p-3 font-bold">
        {outcome === "draw" ? "You ran out of time, but your opponent only has a king." : "You ran out of time."}
      </p>
    );
  }
  if (phase === "resigned") return <p className="border-2 border-ink p-3 font-bold">You resigned this one.</p>;
  if (result.kind === "playing") return <TurnStatus myTurn={myTurn} />;
  if (result.kind === "checkmate") {
    return result.winner === player ? (
      <p className="border-2 border-ink bg-gold p-3 font-bold">You gave checkmate.</p>
    ) : (
      <p className="border-2 border-ink p-3 font-bold">You were checkmated.</p>
    );
  }
  return <p className="border-2 border-ink p-3 font-bold">{DRAWS[result.kind]}</p>;
}

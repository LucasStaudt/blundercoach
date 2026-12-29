"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { updateNotebook } from "@/components/coach/notebookStore";
import { GameShell } from "@/components/layout/GameShell";
import { PlaySetup } from "@/components/play/PlaySetup";
import { drawColor, type ColorChoice } from "@/components/play/SetupChoices";
import { ratingChange, ReportCard, type GameReport } from "@/components/play/PlayerRating";
import { askForReview, keepFinishedGame } from "@/components/play/finishedGames";
import { HelpButtons } from "@/components/play/HelpButtons";
import { playMatch, type SavedMatch } from "@/components/play/savedMatch";
import { readProgress, updateProgress, useProgress } from "@/components/play/useProgress";
import type { TimeControl } from "@/core/chess/clock";
import { outcomeOf, resultOf, type Color, type Game, type Outcome } from "@/core/chess/game";
import { gameId, recordReading } from "@/core/coach/habits";
import { keepOwnGames, keepSlips, ownGame } from "@/core/coach/notebook";
import { PLAY_BOTS, suggestedBot } from "@/core/engine/playBots";
import { type Level } from "@/core/engine/levels";
import type { ScoredPosition } from "@/core/engine/scoring";
import { reviewGame } from "@/core/engine/review";
import { playedOn } from "@/core/badges/record";
import { recordForm } from "@/core/progress/form";
import { marksFor } from "@/core/progress/marks";
import { recordGame, recordMarks } from "@/core/progress/progress";
import { GameBoard } from "./GameBoard";
import { ActionButton, MatchPanel, MatchStrip } from "./MatchPanel";
import { HEADLINES, MatchStatus } from "./MatchStatus";
import { useMatch } from "./useMatch";

export function PlayGame({initialLevel}:{initialLevel?:string}) {
  const [choice, setChoice] = useState<ColorChoice>("white");
  const [control, setControl] = useState<TimeControl | null>(null);
  const progress = useProgress();
  const [chosen, setLevel] = useState<Level | null>(() => PLAY_BOTS.find(level => level.id === initialLevel) ?? null);
  // Sem escolha, sugere o adversário mais parecido com a pessoa.
  const level = chosen ?? suggestedBot(progress?.rating?.value ?? 0);
  const saved = playMatch.useSaved();
  const [report, setReport] = useState<(GameReport & { scan?: ScoredPosition[] }) | null>(null);
  const match = useMatch({ opponent: level.sight, judge: outcomeOf, onEnd: finish });
  const { phase, player, game, playing, myTurn, round, helped, clock } = match;

  useEffect(() => {
    // Voltar até o começo não apaga a partida nem a ajuda que já foi usada.
    if (playing && (game.moves.length > 0 || helped)) playMatch.save({ level, player, game, helped, clock });
  }, [playing, level, player, game, helped, clock]);

  function finish(ended: Game, side: Color, outcome: Outcome) {
    playMatch.save(null);
    // Desistir antes do primeiro lance não é uma partida.
    if (ended.moves.length < 2) return;
    const { helped } = match;
    keepFinishedGame({ at: Date.now(), level: level.id, player: side, outcome, helped, game: ended });
    const won = outcome === "win";
    const before = readProgress().rating;
    updateProgress((current) => {
      const rated = helped ? playedOn(current, Date.now()) : recordGame(current, level, outcome, Date.now());
      return won ? recordMarks(rated, level.id, 1) : rated;
    });
    const fresh: GameReport = {
      rating: ratingChange(before, readProgress().rating, helped),
      helped,
      review: { won, mistakes: null, failed: false },
    };
    setReport(fresh);
    if (helped) return;
    const id = gameId(ended, side);
    updateNotebook((notebook) => keepOwnGames(notebook, [ownGame(id, ended, side, outcome, Date.now())]));
    // Só atualiza a tela se ela ainda mostrar esta partida.
    const show = (change: Pick<NonNullable<GameReport["review"]>, "mistakes" | "failed">) =>
      setReport((shown) => (shown && shown.review === fresh.review ? { ...shown, review: { won, ...change } } : shown));
    reviewGame(ended, side, scan => {
      setReport(shown => shown === fresh ? { ...shown, scan } : shown);
    }).then(
      ({ serious, form, mistakes }) => {
        // O treinador aprende com toda partida, sem a pessoa precisar levar.
        updateNotebook((notebook) => keepSlips(notebook, id, mistakes, new Date(), false));
        updateProgress((current) => {
          const reviewed = {
            ...current,
            coach: recordReading(current.coach, id, mistakes, Date.now()),
            form: recordForm(current.form, { id, at: Date.now(), ...form }),
          };
          return won ? recordMarks(reviewed, level.id, marksFor(serious)) : reviewed;
        });
        show({ mistakes: serious, failed: false });
      },
      () => show({ mistakes: null, failed: true }),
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
    const left = playMatch.abandon();
    if (left) updateProgress((current) => recordGame(current, left, "loss", Date.now()));
    match.begin(drawColor(choice), control);
  }

  const headline = match.outcome ? HEADLINES[match.outcome] : "Game over";
  return (
    <GameShell
      finished={phase !== "setup" && !playing}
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
            scan={report?.scan ?? (report && !report.helped && !report.review?.failed ? "pending" : undefined)}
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
              <MatchStatus result={resultOf(game)} phase={phase} outcome={match.outcome} player={player} myTurn={myTurn} />
            }
          >
            {report && !playing && <><ReportCard report={report} />{!report.helped && <Link href="/profile#chess-dna" className="text-link mt-2">See your Chess DNA</Link>}</>}
            {playing ? (
              <HelpButtons key={round} match={match} rated={progress?.rating != null} />
            ) : (
              <>
                {game.moves.length > 1 && (
                  <Link
                    href="/coach"
                    onClick={askForReview}
                    className="action-quiet mt-4"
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

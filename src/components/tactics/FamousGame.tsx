"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { GameBoard } from "@/components/board/GameBoard";
import { ActionButton, MatchPanel, MatchStrip } from "@/components/board/MatchPanel";
import { HEADLINES, MatchStatus } from "@/components/board/MatchStatus";
import { useMatch } from "@/components/board/useMatch";
import { useCoach } from "@/components/coach/useCoach";
import { GameShell } from "@/components/layout/GameShell";
import { HelpButtons } from "@/components/play/HelpButtons";
import { ratingChange, ReportCard, StartingPoint, type GameReport } from "@/components/play/PlayerRating";
import { EngineCredit } from "@/components/play/SetupChoices";
import { readProgress, updateProgress, useProgress } from "@/components/play/useProgress";
import { Panel } from "@/components/ui/Panel";
import { StickyAction } from "@/components/ui/StickyAction";
import { checkedKing, engineMoveOf, outcomeOf, resultOf, rewind, type Color, type Game, type Outcome } from "@/core/chess/game";
import { ideaOfMove } from "@/core/coach/hints";
import { nearestLevel, type Level } from "@/core/engine/levels";
import { FAMOUS, playerOf, realGameOf, winsInTen, type FamousId, type FamousPosition } from "@/core/tactics/famous";
import { recordFamous, tacticsRating } from "@/core/tactics/record";
import { LineViewer } from "./LineViewer";
import { readFamous, saveFamous, type SavedFamous } from "./savedFamous";

/** Uma posição famosa: a pessoa assume o lado de quem venceu e termina a partida contra o computador. */
export function FamousGame({ id }: { id: FamousId }) {
  const position: FamousPosition = FAMOUS.find((one) => one.id === id)!;
  const [{ start, rest }] = useState(() => realGameOf(position));
  const player = playerOf(start);
  const coach = useCoach();
  const progress = useProgress();
  const [picked, setPicked] = useState<Level | null>(null);
  const [report, setReport] = useState<GameReport | null>(null);
  const [shown, setShown] = useState<number | null>(null);
  const [saved, setSaved] = useState<SavedFamous | null>(null);
  const own = progress && tacticsRating(progress.tactics, progress.rating);
  const level = picked ?? nearestLevel(own?.value ?? 0);
  const known = progress?.tactics.famous.find((result) => result.id === id);
  const match = useMatch({ opponent: level.sight, start, judge: outcomeOf, onEnd: finish });
  const { phase, game, playing, myTurn, round, helped, hint } = match;

  // O que ficou guardado só existe no navegador, então chega depois do primeiro desenho.
  const [loaded, setLoaded] = useState(false);
  if (progress && !loaded) {
    setLoaded(true);
    setSaved(readFamous(id, start));
  }
  useEffect(() => {
    if (playing && (game.moves.length > 0 || helped)) saveFamous(id, { level, game, helped });
  }, [playing, id, level, game, helped]);

  function finish(ended: Game, _side: Color, outcome: Outcome) {
    saveFamous(id, null);
    setSaved(null);
    // Desistir antes do primeiro lance não é uma tentativa.
    if (ended.moves.length < 2) return;
    const { tactics, rating } = readProgress();
    const before = tacticsRating(tactics, rating);
    const first = !tactics.famous.some((result) => result.id === id);
    updateProgress((current) => ({
      ...current,
      tactics: recordFamous(current.tactics, current.rating, {
        id, difficulty: level.rating - position.edge, outcome, helped: match.helped, at: Date.now(),
      }),
    }));
    const after = readProgress().tactics.rating;
    setReport({
      rating: first ? ratingChange(before, after, match.helped) : null,
      helped: match.helped,
    });
  }

  function begin() {
    setPicked(level);
    setReport(null);
    setShown(null);
    match.begin(player);
  }

  function resume(found: SavedFamous) {
    setPicked(found.level);
    setReport(null);
    setShown(null);
    match.resume({ player, game: found.game, helped: found.helped, clock: null });
  }

  const back = (
    <Link href="/tactics/famous" className="text-base font-bold underline">
      Back to famous positions
    </Link>
  );
  const headline = match.outcome ? HEADLINES[match.outcome] : "Game over";
  const viewing = !playing && shown !== null ? rewind(rest, shown) : null;
  const board = viewing
    ? { fen: viewing.fen, moves: [], lastMove: viewing.moves.at(-1), checkedSquare: checkedKing(viewing), onMove: () => {} }
    : match.board;

  return (
    <GameShell
      phone={phase === "setup" ? "panel-first" : "board-first"}
      strip={phase !== "setup" && <MatchStrip match={match} name={position.title} result={headline} />}
      board={<GameBoard key={round} {...board} orientation={player} />}
      panel={
        phase === "setup" ? (
          <Panel className="p-5">
            {back}
            <h1 className="mt-1 font-display text-3xl leading-tight">{position.title}</h1>
            <p className="text-base text-ink-soft">
              {position.winner} against {position.loser}. {position.when}.
            </p>
            <p className="mt-3">{position.before}</p>
            <p className="mt-3 font-bold">
              You are {position.winner}, with the {player} pieces. Would you win?
            </p>
            {own ? (
              <p className="mt-2 text-base">
                When our computer players start here, this side wins about {winsInTen(position)} games in 10. The
                computer defends as our {level.name} would (about {level.rating}).{" "}
                {!known && "Your first try counts for your tactics rating, unless you use help."}
              </p>
            ) : (
              progress && (
                <StartingPoint>This picks an opponent your size and sets your starting rating.</StartingPoint>
              )
            )}
            <EngineCredit />
            <StickyAction>
              {saved && (
                <ActionButton onClick={() => resume(saved)} main>
                  Continue
                </ActionButton>
              )}
              <ActionButton onClick={begin} main={!saved} disabled={!own}>
                {saved ? "Start over" : "Take over"}
              </ActionButton>
            </StickyAction>
          </Panel>
        ) : (
          <MatchPanel
            match={match}
            next={
              match.outcome === "win" ? (
                <Link
                  href="/tactics/famous"
                  className="mt-4 flex min-h-14 items-center justify-center border-4 border-ink bg-sun px-4 font-display text-xl hover:bg-gold"
                >
                  Next position
                </Link>
              ) : (
                <ActionButton onClick={begin} main>
                  Try again
                </ActionButton>
              )
            }
            title={playing ? position.title : headline}
            subtitle={`${position.winner}, ${position.when}`}
            status={
              <MatchStatus result={resultOf(game)} phase={phase} outcome={match.outcome} player={player} myTurn={myTurn} />
            }
          >
            {playing ? (
              <>
                <HelpButtons key={round} match={match} rated={!known} pawns={false} />
                {hint?.status === "move" && (
                  <p className="mt-2 border-2 border-ink bg-board-light p-3">
                    <strong className="block">{coach.name}</strong>
                    {coach.reason(ideaOfMove(game.fen, engineMoveOf(hint.move)))}
                  </p>
                )}
              </>
            ) : (
              <>
                {report?.rating && <ReportCard report={report} title="Your tactics rating" />}
                {report && !report.rating && (
                  <p className="mt-3 text-base">
                    {report.helped
                      ? "You used help, so this didn't change your rating."
                      : "Only the first try changes your rating."}
                  </p>
                )}
                <h2 className="mt-4 font-display text-xl">How it really ended</h2>
                <p className="mt-1">{position.after}</p>
                <LineViewer
                  title={`${position.winner}'s moves`}
                  line={rest}
                  shown={shown ?? 0}
                  onShow={setShown}
                />
                {match.outcome === "win" && <ActionButton onClick={begin}>Play it again</ActionButton>}
                <div className="mt-4">{back}</div>
              </>
            )}
          </MatchPanel>
        )
      }
    />
  );
}

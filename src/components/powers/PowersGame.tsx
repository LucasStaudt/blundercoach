"use client";

import { useEffect, useMemo, useState } from "react";
import { ActionButton, MatchPanel, MatchStrip } from "@/components/board/MatchPanel";
import { HEADLINES, MatchStatus } from "@/components/board/MatchStatus";
import { GameShell } from "@/components/layout/GameShell";
import { HelpButtons } from "@/components/play/HelpButtons";
import { ratingChange, ReportCard, type GameReport } from "@/components/play/PlayerRating";
import { drawColor, type ColorChoice } from "@/components/play/SetupChoices";
import { markPlayed, readProgress, updateProgress, useProgress } from "@/components/play/useProgress";
import type { Color, MoveInput, Outcome } from "@/core/chess/game";
import type { Element, ElementMove } from "@/core/elements/elements";
import { movesOf, resultOfElements, type ElementGame } from "@/core/elements/game";
import type { MapEventKind } from "@/core/elements/map";
import { nearestLevel, type Level } from "@/core/engine/levels";
import { recordPowersGame } from "@/core/progress/progress";
import { ElementBoard } from "./ElementBoard";
import { ElementDemo } from "./ElementDemo";
import { BoardNews, ElementHelp, PowerButton } from "./ElementPanel";
import { PowersSetup } from "./PowersSetup";
import { ELEMENT_TEXT } from "./powerText";
import { readRivalElement, renewRivalElement, useRivalElement } from "./rivalElement";
import { powersMatch, type SavedPowers } from "./savedPowers";
import { useElementMatch } from "./useElementMatch";

const NONE: readonly ElementMove[] = [];

/** Xadrez em um tabuleiro vivo, em que cada lado domina um elemento. Tem rating próprio. */
export function PowersGame() {
  const [choice, setChoice] = useState<ColorChoice>("white");
  const [element, setElement] = useState<Element>("fire");
  /** O que o tabuleiro demonstra antes da partida. */
  const [shown, setShown] = useState<Element | MapEventKind>("fire");
  const theirs = useRivalElement();
  const [picked, setLevel] = useState<Level | null>(null);
  const [report, setReport] = useState<GameReport | null>(null);
  /** A pessoa tocou no botão do poder e vai escolher onde usar. Guarda em que lance foi. */
  const [castingAt, setCastingAt] = useState<number | null>(null);
  const progress = useProgress();
  const saved = powersMatch.useSaved();
  const own = progress?.elements.rating ?? progress?.rating;
  const level = picked ?? nearestLevel(own?.value ?? 0);
  const match = useElementMatch({ opponent: level.sight, onEnd: finish });
  const { phase, player, game, playing, myTurn, round, helped, hint } = match;
  const moves = useMemo(() => (myTurn ? movesOf(game) : NONE), [myTurn, game]);
  const powers = useMemo(() => moves.filter((move) => move.element), [moves]);
  const steps = useMemo(() => moves.filter((move) => !move.element), [moves]);
  const casting = castingAt === game.moves.length && powers.length > 0;

  useEffect(() => {
    // Voltar até o começo não apaga a partida nem a ajuda que já foi usada.
    if (playing && (game.moves.length > 0 || helped)) powersMatch.save({ level, player, game, helped });
  }, [playing, level, player, game, helped]);

  function finish(ended: ElementGame, _side: Color, outcome: Outcome) {
    powersMatch.save(null);
    // Desistir antes do primeiro lance não é uma partida, e não sorteia outro elemento para o adversário.
    if (ended.moves.length < 2) return;
    renewRivalElement();
    const { helped } = match;
    const { elements, rating } = readProgress();
    const before = elements.rating ?? rating;
    if (helped) markPlayed();
    else updateProgress((current) => recordPowersGame(current, level, outcome, Date.now()));
    setReport({ rating: ratingChange(before, readProgress().elements.rating, helped), helped });
  }

  function resume(found: SavedPowers) {
    setReport(null);
    setCastingAt(null);
    setLevel(found.level);
    // "Play again" depois dela repete a cor e o elemento.
    setChoice(found.player);
    setElement(found.game.elements[found.player]);
    match.resume(found);
  }

  function start() {
    setLevel(level);
    setReport(null);
    setCastingAt(null);
    const left = powersMatch.abandon();
    if (left) updateProgress((current) => recordPowersGame(current, left, "loss", Date.now()));
    const side = drawColor(choice);
    const rival = readRivalElement();
    match.begin(side, side === "white" ? { white: element, black: rival } : { white: rival, black: element });
  }

  function handleMove({ from, to, promotion }: MoveInput) {
    setCastingAt(null);
    match.move({ from, to, ...(promotion && { promotion }), ...(casting && { element: game.elements[player] }) });
  }

  const headline = match.outcome ? HEADLINES[match.outcome] : "Game over";
  const hinted = hint && hint.status !== "thinking" ? hint : null;
  const hintSquares = hinted ? (hinted.status === "piece" ? [hinted.move.from] : [hinted.move.from, hinted.move.to]) : [];
  return (
    <GameShell
      phone={phase === "setup" ? "panel-only" : "board-first"}
      strip={phase !== "setup" && <MatchStrip match={match} name={level.name} result={headline} />}
      board={
        phase === "setup" ? (
          <ElementDemo key={shown} show={shown} />
        ) : (
          <ElementBoard
            key={round}
            game={game}
            orientation={player}
            moves={casting ? powers : steps}
            casting={casting}
            hint={playing ? hintSquares : []}
            onMove={handleMove}
          />
        )
      }
      panel={
        phase === "setup" ? (
          <PowersSetup
            level={level}
            choice={choice}
            element={element}
            theirs={theirs}
            shown={shown}
            progress={progress}
            saved={saved}
            onLevel={setLevel}
            onChoice={setChoice}
            onElement={setElement}
            onShow={setShown}
            onResume={resume}
            onStart={start}
          />
        ) : (
          <MatchPanel scan={false}
            match={match}
            next={
              <ActionButton onClick={start} main>
                Play again
              </ActionButton>
            }
            title={playing ? level.name : headline}
            subtitle="Powers"
            status={
              <MatchStatus
                result={resultOfElements(game)}
                phase={phase}
                outcome={match.outcome}
                player={player}
                myTurn={myTurn}
              />
            }
          >
            {report && !playing && <ReportCard report={report} title="Your Powers rating" />}
            {playing && (
              <PowerButton
                game={game}
                player={player}
                casting={casting}
                disabled={powers.length === 0}
                onToggle={() => setCastingAt(casting ? null : game.moves.length)}
              />
            )}
            <BoardNews game={game} player={player} playing={playing} />
            {playing ? (
              <HelpButtons
                key={round}
                match={match}
                rated={own != null}
                pawns={false}
                explain={explainHint}
              />
            ) : (
              <ActionButton onClick={match.reset}>Change element or opponent</ActionButton>
            )}
            <ElementHelp game={game} />
          </MatchPanel>
        )
      }
    />
  );
}

function explainHint(move: ElementMove) {
  return move.element ? `${ELEMENT_TEXT[move.element].name}: ${ELEMENT_TEXT[move.element].hint(move)}` : `Try ${move.from} to ${move.to}.`;
}

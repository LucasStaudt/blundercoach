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
import { nextElement, winElement } from "@/core/elements/arsenal";
import type { Show } from "@/core/elements/demos";
import type { Element, ElementMove } from "@/core/elements/elements";
import { movesOf, positionOf, resultOfElements, targetsOf, type ElementGame } from "@/core/elements/game";
import type { Scene } from "@/core/elements/map";
import { nearestLevel, type Level } from "@/core/engine/levels";
import { recordPowersGame } from "@/core/progress/progress";
import { ElementBoard } from "./ElementBoard";
import { ElementDemo } from "./ElementDemo";
import { ElementIcon } from "./elementArt";
import { EffectChoices } from "./EffectChoices";
import { BoardNews, ElementHelp, PowerPanel } from "./ElementPanel";
import { PowersSetup } from "./PowersSetup";
import { ELEMENT_TEXT } from "./powerText";
import { readRivalElement, renewRivalElement, useRivalElement } from "./rivalElement";
import { powersMatch, type SavedPowers } from "./savedPowers";
import { useElementMatch } from "./useElementMatch";

const NONE: readonly ElementMove[] = [];

/** Xadrez em um tabuleiro vivo, em que cada lado tem um elemento para soltar quando a barra enche. Tem rating próprio. */
export function PowersGame() {
  const [choice, setChoice] = useState<ColorChoice>("white");
  const [scene, setScene] = useState<Scene>("volcano");
  /** O que o tabuleiro demonstra antes da partida. Null mostra o elemento da pessoa. */
  const [picture, setPicture] = useState<Show | null>(null);
  const theirs = useRivalElement();
  const [picked, setLevel] = useState<Level | null>(null);
  const [report, setReport] = useState<GameReport | null>(null);
  /** O elemento que a última vitória deu. */
  const [won, setWon] = useState<Element | null>(null);
  /** A pessoa tocou no botão do poder e vai escolher a casa. Guarda em que lance foi. */
  const [aimingAt, setAimingAt] = useState<number | null>(null);
  const progress = useProgress();
  const shown = picture ?? progress?.arsenal.element ?? "fire";
  const saved = powersMatch.useSaved();
  const own = progress?.elements.rating ?? progress?.rating;
  const level = picked ?? nearestLevel(own?.value ?? 0);
  const match = useElementMatch({ opponent: level.sight, onEnd: finish });
  const { phase, player, game, playing, myTurn, round, helped, hint, cast } = match;
  const moves = useMemo(() => (myTurn ? movesOf(cast?.position ?? positionOf(game)) : NONE), [myTurn, cast, game]);
  const targets = useMemo(() => (myTurn && !cast ? targetsOf(game) : []), [myTurn, cast, game]);
  const aiming = aimingAt === game.moves.length && targets.length > 0;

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
    const { elements, rating, arsenal } = readProgress();
    const before = elements.rating ?? rating;
    if (helped) markPlayed();
    else updateProgress((current) => recordPowersGame(current, level, outcome, Date.now()));
    if (outcome === "win" && !helped) {
      setWon(nextElement(arsenal));
      updateProgress((current) => (current.arsenal.won > arsenal.won ? current : { ...current, arsenal: winElement(current.arsenal) }));
    }
    setReport({ rating: ratingChange(before, readProgress().elements.rating, helped), helped });
  }

  function resume(found: SavedPowers) {
    setReport(null);
    setWon(null);
    setAimingAt(null);
    setLevel(found.level);
    // "Play again" depois dela repete a cor e o cenário.
    setChoice(found.player);
    setScene(found.game.scene);
    match.resume(found);
  }

  function start() {
    setLevel(level);
    setReport(null);
    setWon(null);
    setAimingAt(null);
    const left = powersMatch.abandon();
    if (left) updateProgress((current) => recordPowersGame(current, left, "loss", Date.now()));
    const side = drawColor(choice);
    const own = readProgress().arsenal.element;
    const rival = readRivalElement();
    match.begin(side, side === "white" ? { white: own, black: rival } : { white: rival, black: own }, scene);
  }

  function chooseElement(element: Element) {
    updateProgress((current) => ({ ...current, arsenal: { ...current.arsenal, element, at: Date.now() } }));
  }

  function handleMove({ from, to, promotion }: MoveInput) {
    setAimingAt(null);
    if (aiming) match.castOn(to);
    else match.move({ from, to, ...(promotion && { promotion }) });
  }

  const headline = match.outcome ? HEADLINES[match.outcome] : "Game over";
  const hinted = hint && hint.status !== "thinking" ? hint : null;
  const tip: ElementMove | null = hinted && hinted.move;
  const hintSquares = tip ? (hinted?.status === "piece" ? [tip.from] : [tip.from, tip.to, tip.cast ?? []].flat()) : [];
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
            player={player}
            moves={aiming ? targets.map((square) => ({ from: square, to: square })) : moves}
            cast={cast}
            aiming={aiming}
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
            scene={scene}
            theirs={theirs}
            shown={shown}
            progress={progress}
            saved={saved}
            onLevel={setLevel}
            onChoice={setChoice}
            onScene={setScene}
            onElement={chooseElement}
            onShow={setPicture}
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
            {won && !playing && (
              <p className="mt-3 flex items-center gap-3 rounded-lg bg-gold p-3 leading-tight">
                <ElementIcon element={won} className="size-10 shrink-0" />
                <strong>You earned {ELEMENT_TEXT[won].name}!</strong>
              </p>
            )}
            {playing && (
              <PowerPanel
                game={game}
                player={player}
                myTurn={myTurn}
                cast={cast}
                aiming={aiming}
                usable={targets.length > 0}
                onAim={(on) => setAimingAt(on ? game.moves.length : null)}
                onUndo={match.undoCast}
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
            <EffectChoices />
            <ElementHelp game={game} />
          </MatchPanel>
        )
      }
    />
  );
}

function explainHint({ from, to, cast }: ElementMove) {
  return cast ? `Use your power on ${cast}, then play ${from} to ${to}.` : `Try ${from} to ${to}.`;
}

"use client";

import { useEffect, useRef, useState } from "react";
import { GameBoard } from "@/components/board/GameBoard";
import type { Color, MoveInput } from "@/core/chess/game";
import type { BoardEvent } from "@/core/elements/elements";
import { checkedKingOf, heldOf, positionOf, terrainOf, type Cast, type ElementGame } from "@/core/elements/game";
import type { Scene } from "@/core/elements/map";
import { fenOf } from "@/core/elements/position";
import { Effects } from "./effects";
import { readEffects } from "./effectSettings";
import { HeldTile, TerrainTile } from "./elementArt";
import { nameTerrain } from "./powerText";
import { playSounds } from "./sounds";
import { CAST_MS, MOVE_MS } from "./timing";

interface ElementBoardProps {
  game: ElementGame;
  orientation: Color;
  /** Quem joga aqui. Já viu o próprio poder antes do lance, então ele não se repete. */
  player?: Color;
  moves: readonly MoveInput[];
  /** O poder já solto nesta vez. */
  cast?: Cast | null;
  /** Em vez de lances, as casas em que dá para soltar o poder. */
  aiming?: boolean;
  /** Uma demonstração não faz barulho. */
  silent?: boolean;
  hint?: readonly string[];
  onMove: (move: MoveInput) => void;
}

const NONE: readonly MoveInput[] = [];

/** As cores das casas de cada cenário. As duas ficam longe do branco e do preto das peças. */
const SCENE_COLORS: Record<Scene, { light: string; dark: string }> = {
  volcano: { light: "#efe0d3", dark: "#94786a" },
  sea: { light: "#e6f5ee", dark: "#4c9d95" },
  glacier: { light: "#f1f8fd", dark: "#86aecb" },
  storm: { light: "#dfe2ec", dark: "#767c9c" },
};

/** O que a tela mostra de um lance, em ordem: o poder, o lance e, por fim, o que o tabuleiro fez. */
type Stage = "cast" | "move" | "end";

/** Quem volta lances ou abre uma partida salva vê direto a posição final. */
export function ElementBoard(props: ElementBoardProps) {
  const { game, orientation, player, moves, cast = null, aiming = false, silent = false, hint, onMove } = props;
  const count = game.moves.length;
  const [shown, setShown] = useState<{ count: number; stage: Stage }>({ count, stage: "end" });
  const last = game.moves.at(-1);
  const mine = (count % 2 === 1) === (player === "white") && player !== undefined;
  const afterCast: Stage = last && last.after.length > 0 ? "move" : "end";
  let stage: Stage = "end";
  if (shown.count === count) stage = shown.stage;
  else if (count > shown.count) stage = last?.charged && !mine ? "cast" : afterCast;

  useEffect(() => {
    if (shown.count === count && stage === "end") return;
    const next: Stage = stage === "cast" ? afterCast : "end";
    const timer = setTimeout(() => setShown({ count, stage: next }), { cast: CAST_MS, move: MOVE_MS, end: 0 }[stage]);
    return () => clearTimeout(timer);
  }, [shown, count, stage, afterCast]);

  const position = cast?.position ?? (stage === "cast" ? last!.charged! : stage === "move" ? last!.between : positionOf(game));
  const before = game.moves.at(-2);
  const step = stage === "cast" ? before : last;
  const held = heldOf(position);
  const terrain = terrainOf(position);
  const ground = new Map(
    [...new Set([...terrain.keys(), ...held.keys()])].map((square) => {
      const here = terrain.get(square);
      const names = [here && nameTerrain(here), held.has(square) && (held.get(square) === "ice" ? "frozen" : "stunned")];
      const art = here && <TerrainTile terrain={here} square={square} turned={orientation === "black"} />;
      return [square, { art, name: names.filter(Boolean).join(", ") }];
    }),
  );
  return (
    <GameBoard
      fen={fenOf(position)}
      orientation={orientation}
      moves={stage === "end" ? moves : NONE}
      powers={aiming}
      hint={hint}
      ground={ground}
      colors={SCENE_COLORS[game.scene]}
      lastMove={step && { from: step.from, to: step.to }}
      checkedSquare={stage === "end" && !cast ? checkedKingOf(game) : null}
      onMove={onMove}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {[...held].map(([square, by]) => {
          const { x, y } = placeOf(square, orientation);
          return (
            <div key={square} className="absolute size-1/8" style={{ left: `${x * 12.5}%`, top: `${y * 12.5}%` }}>
              <HeldTile by={by} />
            </div>
          );
        })}
      </div>
      <EffectsLayer game={game} cast={cast} stage={stage} orientation={orientation} silent={silent} />
    </GameBoard>
  );
}

/** A coluna e a linha de uma casa na tela, do canto de cima à esquerda. */
function placeOf(square: string, orientation: Color) {
  const file = square.charCodeAt(0) - 97;
  const row = 8 - Number(square[1]);
  return orientation === "white" ? { x: file, y: row } : { x: 7 - file, y: 7 - row };
}

interface EffectsLayerProps {
  game: ElementGame;
  cast: Cast | null;
  stage: Stage;
  orientation: Color;
  silent: boolean;
}

function EffectsLayer({ game, cast, stage, orientation, silent }: EffectsLayerProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const effects = useRef<Effects | null>(null);
  /** Até que lance o efeito do poder e o do tabuleiro já passaram, e o último poder solto por quem joga. */
  const seen = useRef<{ power: number; board: number; cast: Cast | null }>({ power: game.moves.length, board: game.moves.length, cast });

  useEffect(() => {
    effects.current = new Effects(canvas.current!, (square) => {
      const { x, y } = placeOf(square, orientation);
      return { x: x + 0.5, y: y + 0.5 };
    });
    return () => effects.current?.stop();
  }, [orientation]);

  useEffect(() => {
    const count = game.moves.length;
    const last = game.moves.at(-1);
    const { power, board, cast: old } = seen.current;
    const fresh: BoardEvent[] = [];
    if (cast && cast !== old) fresh.push(...cast.events);
    if (last && stage === "cast" && count > power) fresh.push(...last.events);
    if (last && stage === "end" && count > board) fresh.push(...last.after);
    seen.current = { power: count, board: stage === "end" ? count : Math.min(board, count - 1), cast };
    if (fresh.length === 0) return;
    if (!silent) playSounds(fresh);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const calm = readEffects().show === "calm";
    effects.current?.play(fresh, calm);
    const force = Math.max(...fresh.map(({ kind }) => FORCE[kind] ?? 0));
    if (!calm && force > 0) shake(canvas.current!.parentElement!, force);
  }, [game, cast, stage, silent]);

  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 size-full" />;
}

/** Quanto cada coisa faz o tabuleiro tremer, em pixels. */
const FORCE: Partial<Record<BoardEvent["kind"], number>> = { splash: 7, strike: 7, burn: 6, tide: 4, rock: 4 };

function shake(board: HTMLElement, force: number) {
  const steps = [0, -1, 0.9, -0.7, 0.5, -0.3, 0].map((part, index) => ({
    transform: `translate(${part * force}px, ${(index % 2 ? 0.6 : -0.3) * part * force}px)`,
  }));
  board.animate(steps, { duration: 220 + force * 30 });
}

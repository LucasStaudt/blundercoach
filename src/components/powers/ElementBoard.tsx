"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { GameBoard } from "@/components/board/GameBoard";
import type { Color, MoveInput } from "@/core/chess/game";
import type { BoardEvent, ElementMove } from "@/core/elements/elements";
import { checkedKingOf, positionOf, terrainOf, type ElementGame } from "@/core/elements/game";
import { fenOf } from "@/core/elements/position";
import { Effects } from "./effects";
import { TerrainTile } from "./elementArt";
import { nameTerrain } from "./powerText";
import { MOVE_MS } from "./timing";

interface ElementBoardProps {
  game: ElementGame;
  orientation: Color;
  moves: readonly ElementMove[];
  /** Os lances de agora são poderes. */
  casting?: boolean;
  hint?: readonly string[];
  onMove: (move: MoveInput) => void;
}

const NONE: readonly ElementMove[] = [];

/**
 * O tabuleiro vivo. Mostra primeiro o lance e, um instante depois, o que o tabuleiro fez, cada parte
 * com o seu efeito. Quem volta lances ou abre uma partida salva vê direto a posição final.
 */
export function ElementBoard({ game, orientation, moves, casting = false, hint, onMove }: ElementBoardProps) {
  const count = game.moves.length;
  const [settled, setSettled] = useState(count);
  const last = game.moves.at(-1);
  const waiting = count > settled && last !== undefined && last.after.length > 0;
  const position = waiting ? last.between : positionOf(game);
  const ground = new Map(
    [...terrainOf(position)].map(([square, terrain]) => [
      square,
      { art: <TerrainTile terrain={terrain} square={square} turned={orientation === "black"} />, name: nameTerrain(terrain) },
    ]),
  );

  useEffect(() => {
    if (count === settled) return;
    const timer = setTimeout(() => setSettled(count), waiting ? MOVE_MS : 0);
    return () => clearTimeout(timer);
  }, [count, settled, waiting]);

  const carried = last?.events.find((event) => event.kind === "carry");
  return (
    <GameBoard
      fen={fenOf(position)}
      orientation={orientation}
      moves={waiting ? NONE : moves}
      powers={casting}
      hint={hint}
      ground={ground}
      lastMove={last && { from: last.from, to: carried?.kind === "carry" ? carried.to : last.to }}
      checkedSquare={waiting ? null : checkedKingOf(game)}
      onMove={onMove}
    >
      <EffectsLayer game={game} waiting={waiting} orientation={orientation} />
    </GameBoard>
  );
}

function EffectsLayer({ game, waiting, orientation }: { game: ElementGame; waiting: boolean; orientation: Color }): ReactNode {
  const canvas = useRef<HTMLCanvasElement>(null);
  const effects = useRef<Effects | null>(null);
  /** Quantos lances já tiveram o próprio efeito, e quantos o do tabuleiro. */
  const seen = useRef({ moves: game.moves.length, board: game.moves.length });

  useEffect(() => {
    const white = orientation === "white";
    effects.current = new Effects(canvas.current!, (square) => {
      const file = square.charCodeAt(0) - 97;
      const row = 8 - Number(square[1]);
      return { x: (white ? file : 7 - file) + 0.5, y: (white ? row : 7 - row) + 0.5 };
    });
    return () => effects.current?.stop();
  }, [orientation]);

  useEffect(() => {
    const count = game.moves.length;
    const last = game.moves.at(-1);
    const fresh: BoardEvent[] = [];
    if (last && count > seen.current.moves) fresh.push(...last.events);
    if (last && count > seen.current.board && !waiting) fresh.push(...last.after);
    seen.current = { moves: count, board: waiting ? Math.min(seen.current.board, count - 1) : count };
    if (fresh.length === 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    effects.current?.play(fresh);
    if (fresh.some(({ kind }) => kind === "rock" || kind === "burn")) shake(canvas.current!.parentElement!);
  }, [game, waiting]);

  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 size-full" />;
}

function shake(board: HTMLElement) {
  const steps = [0, -3, 3, -2, 1, 0].map((x, index) => ({ transform: `translate(${x}px, ${index % 2 ? 2 : 0}px)` }));
  board.animate(steps, { duration: 260 });
}

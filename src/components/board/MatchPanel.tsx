"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Panel } from "@/components/ui/Panel";
import { StickyAction } from "@/components/ui/StickyAction";
import type { Game } from "@/core/chess/game";
import { GameReview, type Scan } from "./GameReview";
import { ClockFace } from "./ClockFace";
import type { Match } from "./useMatch";

/** O que o painel precisa saber de uma partida. O modo Powers tem a sua própria. */
export type PanelMatch = Pick<Match, "clock" | "engineFailed" | "game" | "player" | "playing" | "myTurn" | "retry"> & {
  premove?: Match["premove"];
};

interface MatchPanelProps {
  match: PanelMatch;
  training?: boolean;
  scan?: Scan | false;
  title: string;
  subtitle: string;
  /** Mensagem do fim da partida, ou o andamento dela. */
  status: ReactNode;
  /** O próximo passo depois do fim, sempre à vista. */
  next?: ReactNode;
  children: ReactNode;
}

/** Painel ao lado do tabuleiro durante a partida, igual em todos os modos. */
export function MatchPanel({ match, training, scan, title, subtitle, status, next, children }: MatchPanelProps) {
  const { clock, engineFailed, game, player, playing, premove } = match;
  // No celular, durante a partida, isto já está na faixa em cima do tabuleiro.
  const inStrip = playing ? "max-md:hidden" : "";
  return (
    <Panel className="p-5">
      {/* No celular, o nome e o resultado já estão na faixa em cima do tabuleiro. */}
      <div className="max-md:sr-only">
        <h1 className="font-display text-2xl">{title}</h1>
        <p className="text-base text-ink-soft">{subtitle}</p>
      </div>
      <div aria-live="polite" className={`md:mt-3 ${engineFailed ? "" : inStrip}`}>
        {engineFailed ? (
          <p className="border-2 border-ink bg-sun p-3 font-bold">
            Your opponent could not reply. Check your connection and try again.
          </p>
        ) : (
          status
        )}
      </div>
      {!playing && next && <div className="md:hidden">{next}</div>}
      {premove && (
        <p className="mt-2 text-base">
          Premove set: {premove.from}–{premove.to}. Click the board to cancel.
        </p>
      )}
      {engineFailed && (
        <ActionButton onClick={match.retry} main>
          Try again
        </ActionButton>
      )}
      {clock && (
        <div className={`mt-3 grid grid-cols-2 gap-3 ${inStrip}`}>
          <ClockFace clock={clock} side={player} label="You" />
          <ClockFace clock={clock} side={player === "white" ? "black" : "white"} label="Opponent" />
        </div>
      )}
      <div className={playing ? "max-md:-mt-7" : ""}>{children}</div>
      {!playing && scan !== false && <GameReview training={training} game={game} player={player} scan={scan} />}
      <MoveList game={game} />
      {!playing && next && (
        <div className="contents max-md:hidden">
          <StickyAction>{next}</StickyAction>
        </div>
      )}
    </Panel>
  );
}

/** Quem joga e de quem é a vez, numa linha só, para o celular. */
export function MatchStrip({ match, name, result }: { match: PanelMatch; name: string; result: string }) {
  const { clock, player, playing, myTurn } = match;
  return (
    <div className="flex min-h-11 items-stretch border-2 border-ink bg-paper leading-tight">
      <strong className="flex min-w-0 flex-1 items-center px-3 font-display text-base font-normal">
        <span className="truncate">{name}</span>
      </strong>
      {clock && playing && (
        <>
          <ClockFace clock={clock} side={player === "white" ? "black" : "white"} label="Opponent" small />
          <ClockFace clock={clock} side={player} label="You" small />
        </>
      )}
      <span
        aria-live="polite"
        className={`flex shrink-0 items-center border-l-2 border-ink px-3 text-base font-bold ${
          playing && !myTurn ? "" : "bg-gold"
        }`}
      >
        {!playing ? result : myTurn ? "Your turn" : "Thinking…"}
      </span>
    </div>
  );
}

export function TurnStatus({ myTurn }: { myTurn: boolean }) {
  return (
    <p className={`border-2 border-ink p-3 font-bold ${myTurn ? "bg-gold" : ""}`}>
      {myTurn ? "Your turn" : "Your opponent is thinking…"}
    </p>
  );
}

export function ActionButton({
  children,
  onClick,
  type = "button",
  main = false,
  disabled = false,
  autoFocus = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  /** "submit" envia o formulário em volta. */
  type?: "button" | "submit";
  main?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      autoFocus={autoFocus}
      className={`mt-4 w-full border-ink px-2 disabled:cursor-not-allowed disabled:opacity-50 ${
        main
          ? "min-h-14 border-4 bg-sun font-display text-xl enabled:hover:bg-gold"
          : "min-h-12 border-2 bg-paper font-bold enabled:hover:bg-board-light"
      }`}
    >
      {children}
    </button>
  );
}

export function MoveList({ game }: { game: Game }) {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [game]);

  if (game.moves.length === 0) return null;
  const [, side, , , , number] = game.start.split(" ");
  const first = Number(number) || 1;
  const moves = side === "b" ? [null, ...game.moves] : game.moves;
  const turns = Array.from({ length: Math.ceil(moves.length / 2) }, (_, index) =>
    moves.slice(index * 2, index * 2 + 2),
  );
  return (
    <ol
      ref={list}
      tabIndex={0}
      aria-label="Moves"
      className="mt-4 max-h-56 overflow-y-auto border-2 border-ink"
    >
      {turns.map(([white, black], index) => (
        <li key={index} className="grid grid-cols-[3rem_1fr_1fr] px-3 py-1 even:bg-board-light">
          <span className="text-ink-soft">{first + index}.</span>
          <span>{white?.notation ?? "…"}</span>
          <span>{black?.notation}</span>
        </li>
      ))}
    </ol>
  );
}

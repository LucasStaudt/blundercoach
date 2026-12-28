"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { Hint, MatchPhase } from "@/components/board/useMatch";
import type { Color, Outcome } from "@/core/chess/game";
import { other, type ElementMove, type Elements } from "@/core/elements/elements";
import {
  castOn,
  createElementGame,
  outcomeOfElements,
  playElementMove,
  rewindElements,
  turnOf,
  type Cast,
  type ElementGame,
} from "@/core/elements/game";
import { drawSeed, type Scene } from "@/core/elements/map";
import type { Sight } from "@/core/engine/sight";
import { showTime } from "./timing";
import { Thinker } from "./thinker";

const REPLY_DELAY_MS = 500;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface ElementMatchSettings {
  opponent: Sight;
  /** Chamado uma vez no fim de cada partida, também quando a pessoa desiste. */
  onEnd: (game: ElementGame, player: Color, outcome: Outcome) => void;
}

/**
 * Uma partida do modo Powers contra o computador. É irmã do `useMatch`, com outras regras e outro
 * adversário. Aqui não há relógio nem premove: o tabuleiro muda entre um lance e outro.
 */
export function useElementMatch({ opponent, onEnd }: ElementMatchSettings) {
  const [phase, setPhase] = useState<MatchPhase>("setup");
  const [player, setPlayer] = useState<Color>("white");
  const [game, setGame] = useState<ElementGame>(() => createElementGame({ white: "fire", black: "water" }, "volcano", null));
  const [engineFailed, setEngineFailed] = useState(false);
  const [helped, setHelped] = useState(false);
  const [hint, setHint] = useState<Hint | null>(null);
  /** O poder que a pessoa já soltou, à espera do lance que vem com ele. */
  const [cast, setCast] = useState<Cast | null>(null);
  const [round, setRound] = useState(0);
  const thinker = useRef<Thinker | null>(null);
  // Muda a cada partida, para ignorar respostas que chegam atrasadas.
  const match = useRef(0);

  async function reply(current: ElementGame, side: Color) {
    const id = match.current;
    setEngineFailed(false);
    try {
      // Dá tempo de ver o que o próprio lance fez no tabuleiro.
      const pause = wait(REPLY_DELAY_MS + showTime(current.moves.at(-1)));
      thinker.current ??= new Thinker();
      const move = await thinker.current.think(current, opponent);
      await pause;
      if (id !== match.current) return;
      const next = playElementMove(current, move);
      if (!next) throw new Error("O adversário tentou um lance ilegal.");
      setGame(next);
      finishIfOver(next, side);
    } catch {
      if (id !== match.current) return;
      restartThinker();
      setEngineFailed(true);
    }
  }

  function restartThinker() {
    thinker.current?.dispose();
    thinker.current = null;
  }

  function finishIfOver(next: ElementGame, side: Color) {
    const ended = outcomeOfElements(next, side);
    if (ended) onEnd(next, side, ended);
    return ended !== null;
  }

  function open(state: { player: Color; game: ElementGame; helped: boolean }) {
    match.current++;
    setRound((value) => value + 1);
    setEngineFailed(false);
    setPlayer(state.player);
    setGame(state.game);
    setHelped(state.helped);
    setHint(null);
    setCast(null);
    setPhase("playing");
    // No celular o botão de começar fica abaixo do tabuleiro.
    window.scrollTo({ top: 0 });
  }

  function begin(side: Color, elements: Elements, scene: Scene) {
    open({ player: side, game: createElementGame(elements, scene, drawSeed()), helped: false });
  }

  const earlier = game.moves.length - (turnOf(game) === player ? 2 : 1);

  function takeBack() {
    match.current++;
    setHint(null);
    setCast(null);
    setHelped(true);
    setEngineFailed(false);
    setGame(rewindElements(game, earlier));
  }

  async function askHint() {
    setHelped(true);
    // A dica é para a vez inteira, com o poder, então o que já foi solto volta.
    setCast(null);
    if (hint && hint.status !== "thinking") return setHint({ ...hint, status: "move" });
    setHint({ status: "thinking" });
    const id = match.current;
    const still = (shown: Hint | null) => id === match.current && shown?.status === "thinking";
    try {
      thinker.current ??= new Thinker();
      const move = await thinker.current.think(game, null);
      setHint((shown) => (still(shown) ? { status: "piece", move } : shown));
    } catch {
      restartThinker();
      setHint((shown) => (still(shown) ? null : shown));
    }
  }

  function leave(next: Exclude<MatchPhase, "playing">) {
    match.current++;
    setEngineFailed(false);
    setHint(null);
    setCast(null);
    setPhase(next);
  }

  const judged = phase === "setup" ? null : outcomeOfElements(game, player);
  const playing = phase === "playing" && !judged;
  const myTurn = playing && turnOf(game) === player;

  // O adversário começa a pensar só depois que a partida nova chegou à tela, já com o nível dela.
  // O Next guarda a página ao navegar: sair para o Worker, e voltar pede a resposta que faltou.
  const wakeUp = useEffectEvent(() => {
    if (playing && !myTurn && !engineFailed) void reply(game, player);
  });
  useEffect(
    () => () => {
      match.current++;
      thinker.current?.dispose();
      thinker.current = null;
    },
    [],
  );
  useEffect(() => {
    const timer = setTimeout(wakeUp, 0);
    return () => clearTimeout(timer);
  }, [round]);

  function move(input: ElementMove) {
    const next = myTurn && playElementMove(game, { ...input, ...(cast && { cast: cast.square }) });
    if (!next) return;
    setGame(next);
    setCast(null);
    setHint(null);
    if (!finishIfOver(next, player)) void reply(next, player);
  }

  return {
    phase,
    player,
    opponentSide: other(player),
    game,
    /** Resultado para quem joga, ou null antes do fim. */
    outcome: phase === "resigned" ? ("loss" as const) : judged,
    playing,
    myTurn,
    engineFailed,
    helped,
    hint,
    canTakeBack: playing && earlier >= 0,
    clock: null,
    round,
    begin,
    resume: open,
    move,
    cast,
    /** Solta o poder em uma casa. A dica de antes já não vale. */
    castOn(square: string) {
      const next = myTurn && !cast ? castOn(game, square) : null;
      if (!next) return;
      setHint(null);
      setCast(next);
    },
    undoCast: () => setCast(null),
    askHint: () => void askHint(),
    takeBack,
    retry: () => void reply(game, player),
    resign() {
      leave("resigned");
      onEnd(game, player, "loss");
    },
    reset: () => leave("setup"),
  };
}

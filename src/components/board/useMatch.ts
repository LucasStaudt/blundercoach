"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  createClock,
  giveTurn,
  outcomeOnTime,
  pressClock,
  timeLeft,
  type Clock,
  type TimeControl,
} from "@/core/chess/clock";
import {
  checkedKing,
  createGame,
  legalMoves,
  parseEngineMove,
  playMove,
  rewind,
  turnOf,
  type Color,
  type Game,
  type MoveInput,
  type Outcome,
} from "@/core/chess/game";
import { playPremove, premoveOptions, previewPremoves } from "@/core/chess/premove";
import { chooseMove, depthOf, type Candidate, type Sight } from "@/core/engine/sight";
import { Stockfish } from "@/core/engine/stockfish";

/** Pausa mínima, para dar tempo de ver o próprio lance antes da resposta. */
const REPLY_DELAY_MS = 600;
/** Tempo para ver a resposta do adversário antes de o premove sair. */
const PREMOVE_DELAY_MS = 200;
/** Até onde o Stockfish calcula uma dica. */
const HINT_DEPTH = 12;
const NO_MOVES: MoveInput[] = [];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export type MatchPhase = "setup" | "playing" | "resigned" | "flagged";

/** A dica mostra primeiro só a peça, para a pessoa ainda pensar no lance. */
export type Hint = { status: "thinking" } | { status: "piece" | "move"; move: MoveInput };

export interface MatchState {
  player: Color;
  game: Game;
  helped: boolean;
  clock: Clock | null;
}

export interface MatchSettings {
  /** Quanto o adversário enxerga. */
  opponent: Sight;
  repertoire?: (game: Game) => string | undefined;
  /** Posição inicial, quando não é a do xadrez normal. */
  start?: string;
  /** Diz se a partida acabou e como, do lado de quem joga. */
  judge: (game: Game, player: Color) => Outcome | null;
  /** Chance de o adversário jogar um lance qualquer nesta posição. */
  distraction?: (game: Game, player: Color) => number;
  /** Tira da conta os lances que a regra deste modo torna ruins. O motor só conhece o xadrez normal. */
  sift?: (fen: string, candidates: readonly Candidate[]) => readonly Candidate[];
  /** Chamado uma vez no fim de cada partida, também quando a pessoa desiste. */
  onEnd?: (game: Game, player: Color, outcome: Outcome) => void;
}

/** Uma partida contra o computador, da escolha ao resultado. Cada modo traz as suas regras. */
export function useMatch({ opponent, repertoire, start, judge, distraction, sift, onEnd }: MatchSettings) {
  const [phase, setPhase] = useState<MatchPhase>("setup");
  const [player, setPlayer] = useState<Color>("white");
  const [game, setGame] = useState<Game>(() => createGame(start));
  const [engineFailed, setEngineFailed] = useState(false);
  const [queue, setQueue] = useState<MoveInput[]>([]);
  const [clock, setClock] = useState<Clock | null>(null);
  const [helped, setHelped] = useState(false);
  const [hint, setHint] = useState<Hint | null>(null);
  const [round, setRound] = useState(0);
  const engine = useRef<Stockfish | null>(null);
  // Muda a cada partida, para ignorar respostas que chegam atrasadas.
  const match = useRef(0);
  // Quando a última resposta chegou ao tabuleiro.
  const repliedAt = useRef(0);

  async function reply(current: Game, side: Color) {
    const id = match.current;
    setEngineFailed(false);
    try {
      const pause = wait(REPLY_DELAY_MS);
      engine.current ??= Stockfish.start();
      const candidates = await engine.current.candidates(current.fen, depthOf(opponent));
      const distracted = Math.random() < (distraction?.(current, side) ?? 0);
      const remembered = repertoire?.(current);
      const move = remembered && candidates.some(c => c.move === remembered) ? remembered : distracted
        ? candidates[Math.floor(Math.random() * candidates.length)].move
        : chooseMove(current.fen, sift?.(current.fen, candidates) ?? candidates, opponent, current.moves.at(-1)?.to);
      await pause;
      if (id !== match.current) return;
      const next = playMove(current, parseEngineMove(move));
      if (!next) throw new Error("O adversário tentou um lance ilegal.");
      repliedAt.current = Date.now();
      setGame(next);
      press(turnOf(current));
      const ended = judge(next, side);
      if (ended) onEnd?.(next, side, ended);
    } catch {
      if (id !== match.current) return;
      engine.current?.dispose();
      engine.current = null;
      setEngineFailed(true);
    }
  }

  function press(side: Color) {
    const now = Date.now();
    setClock((current) => current && pressClock(current, side, now));
  }

  function advance(next: Game, side: Color) {
    setGame(next);
    setHint(null);
    press(side);
    const ended = judge(next, side);
    if (ended) onEnd?.(next, side, ended);
    else void reply(next, side);
  }

  function begin(side: Color, control?: TimeControl | null) {
    const fresh = createGame(start);
    open({ player: side, game: fresh, helped: false, clock: control ? createClock(control) : null });
  }

  /** Abre uma partida nova ou uma que tinha ficado pela metade. Se a vez é do adversário, `wakeUp` pede o lance. */
  function open(state: MatchState) {
    match.current++;
    setQueue([]);
    setRound((value) => value + 1);
    setEngineFailed(false);
    setPlayer(state.player);
    setGame(state.game);
    setHelped(state.helped);
    setHint(null);
    // O tempo com a página fechada não conta.
    setClock(state.clock && { ...state.clock, since: Date.now() });
    setPhase("playing");
    engine.current ??= Stockfish.start();
    engine.current.newGame().catch(() => {});
    // No celular o botão de começar fica abaixo do tabuleiro.
    window.scrollTo({ top: 0 });
  }

  const firstTurn = turnOf({ ...game, fen: createGame(start).fen }) === player ? 0 : 1;
  const earlier = game.moves.length - (turnOf(game) === player ? 2 : 1);

  function takeBack() {
    match.current++;
    setQueue([]);
    setHint(null);
    setHelped(true);
    setEngineFailed(false);
    setGame(rewind(game, earlier));
    const now = Date.now();
    setClock((current) => current && giveTurn(current, player, now));
  }

  async function askHint() {
    setHelped(true);
    if (hint && hint.status !== "thinking") return setHint({ ...hint, status: "move" });
    setHint({ status: "thinking" });
    const id = match.current;
    const still = (shown: Hint | null) => id === match.current && shown?.status === "thinking";
    try {
      engine.current ??= Stockfish.start();
      const move = parseEngineMove((await engine.current.best(game.fen, HINT_DEPTH)).move);
      setHint((shown) => (still(shown) ? { status: "piece", move } : shown));
    } catch {
      engine.current?.dispose();
      engine.current = null;
      setHint((shown) => (still(shown) ? null : shown));
    }
  }

  function leave(next: Exclude<MatchPhase, "playing">) {
    match.current++;
    setQueue([]);
    setEngineFailed(false);
    setHint(null);
    const now = Date.now();
    setClock((current) => current && giveTurn(current, player, now));
    setPhase(next);
    if (next === "setup") setGame(createGame(start));
  }

  const judged = judge(game, player);
  const outcome: Outcome | null = phase === "resigned" ? "loss" : phase === "flagged" ? outcomeOnTime(game, player) : judged;
  const playing = phase === "playing" && !judged;
  const myTurn = playing && turnOf(game) === player && !queue.length;
  const premoveDue = playing && turnOf(game) === player ? queue[0] : null;

  // Na vez de quem joga, um premove marcado sempre sai ou é descartado. Vale também para o
  // que chega depois da resposta, como o de uma peça que ainda estava sendo arrastada.
  const releasePremove = useEffectEvent((move: MoveInput) => {
    if (move !== premoveDue) return;
    const next = playPremove(game, move);
    setQueue(next ? queue.slice(1) : []);
    if (next) advance(next, player);
  });
  useEffect(() => {
    if (!premoveDue) return;
    const delay = Math.max(repliedAt.current + PREMOVE_DELAY_MS - Date.now(), 0);
    const timer = setTimeout(() => releasePremove(premoveDue), delay);
    return () => clearTimeout(timer);
  }, [premoveDue]);

  // O adversário começa a pensar só depois que a partida nova chegou à tela, já com o nível dela.
  // O Next guarda a página ao navegar: sair para o Stockfish, e voltar pede a resposta que faltou.
  const wakeUp = useEffectEvent(() => {
    if (playing && turnOf(game) !== player && !engineFailed) void reply(game, player);
  });
  useEffect(
    () => () => {
      match.current++;
      engine.current?.dispose();
      engine.current = null;
    },
    [],
  );
  useEffect(() => {
    const timer = setTimeout(wakeUp, 0);
    return () => clearTimeout(timer);
  }, [round]);

  const flag = useEffectEvent(() => {
    leave("flagged");
    onEnd?.(game, player, outcomeOnTime(game, player));
  });
  const ticking = playing && clock?.running === player ? clock : null;
  useEffect(() => {
    if (!ticking) return;
    const timer = setTimeout(flag, timeLeft(ticking, player, Date.now()));
    return () => clearTimeout(timer);
  }, [ticking, player]);

  const preview = playing ? previewPremoves(game, player, queue) : game.fen;
  let moves = NO_MOVES;
  if (myTurn) moves = legalMoves(game);
  else if (playing) moves = premoveOptions({ ...game, fen: preview }, player);

  function handleMove(move: MoveInput) {
    if (!playing) return;
    if (!myTurn) return setQueue(previous => [...previous, move]);
    const next = playMove(game, move);
    if (next) advance(next, player);
  }

  return {
    phase,
    player,
    game,
    /** Resultado para quem joga, ou null antes do fim. */
    outcome,
    playing,
    myTurn,
    engineFailed,
    round,
    helped,
    hint: playing ? hint : null,
    clock: clock && !playing ? { ...clock, running: null } : clock,
    begin,
    beginWithMove(side: Color, position: Game, move: MoveInput) {
      if (phase !== "setup" || turnOf(position) !== side) return;
      const next = playMove(position, move);
      if (!next) return;
      // Opening a round schedules exactly one reply through wakeUp.
      open({ player: side, game: next, helped: false, clock: null });
      const result = judge(next, side);
      if (result) onEnd?.(next, side, result);
    },
    resume: open,
    canTakeBack: playing && earlier >= firstTurn,
    takeBack,
    askHint: () => void askHint(),
    resign: () => {
      leave("resigned");
      onEnd?.(game, player, "loss");
    },
    reset: () => leave("setup"),
    retry: () => void reply(game, player),
    /** O que o tabuleiro precisa saber. Use `round` como key para limpar a escolha entre partidas. */
    board: {
      fen: preview,
      moves,
      premoves: playing ? queue : [],
      hint: playing ? hintSquares(hint) : [],
      lastMove: game.moves.at(-1),
      checkedSquare: checkedKing(game),
      onMove: handleMove,
      onCancelPremove: () => setQueue([]),
    },
  };
}

function hintSquares(hint: Hint | null) {
  if (!hint || hint.status === "thinking") return [];
  return hint.status === "piece" ? [hint.move.from] : [hint.move.from, hint.move.to];
}

export type Match = ReturnType<typeof useMatch>;

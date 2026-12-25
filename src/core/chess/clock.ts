import type { Color, Game, Outcome } from "./game";

/** Tempo de cada lado, em minutos, e o que se ganha por lance, em segundos. */
export interface TimeControl {
  minutes: number;
  increment: number;
}

export interface Clock {
  control: TimeControl;
  /** Milissegundos que restavam para cada lado quando `running` começou a contar. */
  left: Record<Color, number>;
  running: Color | null;
  since: number;
}

export function createClock(control: TimeControl): Clock {
  const time = control.minutes * 60_000;
  return { control, left: { white: time, black: time }, running: null, since: 0 };
}

export function timeLeft(clock: Clock, side: Color, now: number) {
  const spent = clock.running === side ? now - clock.since : 0;
  return Math.max(clock.left[side] - spent, 0);
}

/** `side` acabou de jogar: para o relógio dele e liga o do outro. O primeiro lance não gasta tempo. */
export function pressClock(clock: Clock, side: Color, now: number): Clock {
  const bonus = clock.running === side ? clock.control.increment * 1000 : 0;
  return {
    ...clock,
    left: { ...clock.left, [side]: timeLeft(clock, side, now) + bonus },
    running: side === "white" ? "black" : "white",
    since: now,
  };
}

/** Passa a vez para `side` sem devolver o tempo gasto, como ao voltar um lance. */
export function giveTurn(clock: Clock, side: Color, now: number): Clock {
  if (!clock.running) return clock;
  const left = { white: timeLeft(clock, "white", now), black: timeLeft(clock, "black", now) };
  return { ...clock, left, running: side, since: now };
}

/** Quem deixa o tempo acabar perde, a não ser que o outro só tenha o rei. */
export function outcomeOnTime(game: Game, player: Color): Outcome {
  const others = player === "white" ? /[pnbrq]/ : /[PNBRQ]/;
  return others.test(game.fen.split(" ")[0]) ? "loss" : "draw";
}

/** "4:05", e com décimos nos últimos dez segundos. */
export function formatTime(ms: number) {
  if (ms < 10_000) return `0:0${(Math.floor(ms / 100) / 10).toFixed(1)}`;
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

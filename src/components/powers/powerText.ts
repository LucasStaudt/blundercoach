import type { Color } from "@/core/chess/game";
import { FIRE_LASTS, ROCK_LASTS, type BoardEvent, type Element, type ElementMove, type PlayedElementMove } from "@/core/elements/elements";
import type { Terrain } from "@/core/elements/game";
import type { MapEvent, MapEventKind } from "@/core/elements/map";

/** O nome de cada elemento, o que ele faz e o que tocar depois de escolher o poder. */
export const ELEMENT_TEXT: Record<Element, { name: string; text: string; how: string; hint: (move: ElementMove) => string }> = {
  fire: {
    name: "Fire",
    text: `Light a square in the middle four ranks. After your opponent's reply, anything still there burns. It stays on fire for ${FIRE_LASTS / 2} turns.`,
    how: "Tap a square to light it.",
    hint: ({ to }) => `Light a fire on ${to}.`,
  },
  water: {
    name: "Water",
    text: "Push an enemy piece one square, in any direction.",
    how: "Tap an enemy piece, then where to push it.",
    hint: ({ from, to }) => `Push the piece on ${from} to ${to}.`,
  },
  earth: {
    name: "Earth",
    text: `Raise a rock on an empty square. It blocks the way for ${ROCK_LASTS / 2} turns, even a check.`,
    how: "Tap an empty square to raise a rock.",
    hint: ({ to }) => `Raise a rock on ${to}.`,
  },
  air: {
    name: "Air",
    text: "Fly a knight, bishop, rook or queen up to two squares away, over anything, to an empty square.",
    how: "Tap one of your pieces, then where it lands.",
    hint: ({ from, to }) => `Fly from ${from} to ${to}.`,
  },
};

/** O que o tabuleiro faz sozinho. `coming` completa "in 2 turns". */
export const EVENT_TEXT: Record<MapEventKind, { name: string; text: string; coming: string; now: string }> = {
  volcano: {
    name: "Volcano",
    text: "Lava burns whatever stands on it, then spreads.",
    coming: "Volcano erupts",
    now: "The volcano is erupting. Nothing can cross the fire.",
  },
  river: {
    name: "River",
    text: "A river runs through ranks 4 and 5. Two waves carry every piece on it one square each.",
    coming: "River floods ranks 4 and 5",
    now: "The river is running.",
  },
  quake: {
    name: "Earthquake",
    text: "Rocks rise from empty squares and block the way.",
    coming: "Earthquake raises rocks",
    now: "Rocks block the way. Knights can jump them.",
  },
  whirlwind: {
    name: "Whirlwinds",
    text: "Two whirlwinds are linked. A piece that lands on one comes out of the other, if it's empty.",
    coming: "Whirlwinds touch down",
    now: "Land on a whirlwind to come out of the other one.",
  },
};

export const POWER_RULES = [
  "A power takes your turn, like a move.",
  "Nothing can land on fire or rock, or slide across it. Knights and flying pieces go over it.",
  "Powers and the board never hurt or move a king. A king puts out any fire that starts under it.",
  "Your king can't be left in check, and that includes what the board is about to do.",
  "A marked square shows what's coming and in how many turns.",
];

const inTurns = (moves: number) => (moves <= 2 ? "this turn" : `in ${Math.ceil(moves / 2)} turns`);

/** A previsão de um acontecimento, como "Volcano erupts in 2 turns". */
export const forecast = (event: MapEvent, ply: number) => `${EVENT_TEXT[event.kind].coming} ${inTurns(event.start - ply)}.`;

/** O segundo tempo de um acontecimento que já começou. */
export function secondWave({ kind }: MapEvent, moves: number) {
  const what = { volcano: "The lava spreads", river: "The next wave comes", quake: "More rocks rise", whirlwind: "" }[kind];
  return `${what} ${inTurns(moves)}.`;
}

export function nameTerrain(terrain: Terrain) {
  if (terrain.kind !== "warning") return { fire: "on fire", rock: "rock", river: "river", whirlwind: "whirlwind" }[terrain.kind];
  const what = { fire: "fire", rock: "a rock", wave: "a wave", whirlwind: "a whirlwind" }[terrain.of];
  return `${what} comes ${inTurns(terrain.in)}`;
}

const PIECES: Record<string, string> = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen" };

/** O que o último lance e o tabuleiro fizeram, em uma ou duas frases. */
export function tellNews(move: PlayedElementMove, mine: boolean, player: Color): string {
  const told = [...move.events.map((event) => tellPower(event, mine)), ...tellBoard(move.after, player)];
  return told.filter(Boolean).join(" ");
}

function tellPower(event: BoardEvent, mine: boolean) {
  const who = mine ? "You" : "Your opponent";
  const [my, their] = mine ? ["your", "their"] : ["their", "your"];
  if (event.kind === "ignite") return `${who} lit a fire on ${event.square}.`;
  if (event.kind === "rock") return `${who} raised a rock on ${event.square}.`;
  if (event.kind === "push") return `${who} pushed ${their} piece from ${event.from} to ${event.to}.`;
  if (event.kind === "fly") return `${who} flew ${my} piece from ${event.from} to ${event.to}.`;
  if (event.kind === "carry") return `The whirlwind carried it to ${event.to}.`;
  return "";
}

function tellBoard(events: readonly BoardEvent[], player: Color): string[] {
  const burnt = events.flatMap((event) => {
    if (event.kind !== "burn" || !event.piece) return [];
    const white = event.piece < "a";
    const owner = white === (player === "white") ? "your" : "their";
    return `The fire burned ${owner} ${PIECES[event.piece.toLowerCase()]} on ${event.square}.`;
  });
  const drifts = events.filter(({ kind }) => kind === "drift").length;
  const rocks = events.filter(({ kind }) => kind === "rock").length;
  const out = events.find(({ kind }) => kind === "fizzle");
  return [
    ...burnt,
    events.some(({ kind }) => kind === "wave") ? (drifts > 0 ? `A wave carried ${drifts} ${drifts === 1 ? "piece" : "pieces"}.` : "A wave ran through.") : "",
    rocks > 0 ? `${rocks === 1 ? "A rock" : "Rocks"} rose from the ground.` : "",
    out && "square" in out ? `Nothing happened on ${out.square}, because someone was standing there.` : "",
  ];
}

import type { Color } from "@/core/chess/game";
import type { Show } from "@/core/elements/demos";
import type { BoardEvent, Element, PlayedElementMove } from "@/core/elements/elements";
import type { Terrain, WarningOf } from "@/core/elements/game";
import type { MapEvent, MapEventKind, Scene } from "@/core/elements/map";

/** O nome de cada elemento, o que ele faz e o que tocar para soltar. */
export const ELEMENT_TEXT: Record<Element, { name: string; text: string; how: string }> = {
  fire: {
    name: "Fire",
    text: "Light three squares in a row. Your opponent gets one move to run, then they burn.",
    how: "Tap the middle square of the fire.",
  },
  water: {
    name: "Water",
    text: "Make a splash that pushes away every enemy piece around it.",
    how: "Tap a square to splash.",
  },
  ice: {
    name: "Ice",
    text: "Freeze an enemy piece for two turns. It can't move or protect anything.",
    how: "Tap a piece to freeze it.",
  },
  lightning: {
    name: "Lightning",
    text: "Strike an enemy piece. The bolt jumps to two more nearby, and none of them can move for a turn.",
    how: "Tap a piece to strike it.",
  },
};

export const SCENE_TEXT: Record<Scene, { name: string; text: string }> = {
  volcano: { name: "Volcano", text: "Lava burns four squares." },
  sea: { name: "Sea", text: "The tide carries two ranks one square to the side." },
  glacier: { name: "Glacier", text: "Icebergs rise and block the way." },
  storm: { name: "Storm", text: "Lightning strikes four squares and stuns the pieces there." },
};

/** Completa com "this turn". */
const COMING: Record<MapEventKind, string> = {
  lava: "Lava bursts out",
  tide: "The tide rolls in",
  iceberg: "Icebergs rise",
  bolts: "Lightning strikes",
};

export const POWER_RULES = [
  "Every move charges your bar, and captures charge it more.",
  "When it's full, use your power on a square, then make your move. There's no hurry: it stays full.",
  "The board acts every four turns. Marked squares show where, one turn before.",
  "Nothing can cross fire or rock, except a knight's jump.",
  "Kings can't be burned, pushed, frozen or stunned.",
];

export const describeShow = (show: Show): { name: string; text: string } =>
  show in SCENE_TEXT ? SCENE_TEXT[show as Scene] : ELEMENT_TEXT[show as Element];

const inTurns = (moves: number) => (moves <= 2 ? "this turn" : `in ${Math.ceil(moves / 2)} turns`);

export const forecast = (event: MapEvent, ply: number) => `${COMING[event.kind]} ${inTurns(event.start - ply)}.`;

const WARNINGS: Record<WarningOf, string> = { fire: "fire", rock: "an iceberg", wave: "the tide", bolt: "lightning" };

export const nameTerrain = (terrain: Terrain) =>
  terrain.kind === "warning" ? `${WARNINGS[terrain.of]} comes ${inTurns(terrain.in)}` : { fire: "on fire", rock: "iceberg" }[terrain.kind];

const PIECES: Record<string, string> = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen" };

/** O que o último lance e o tabuleiro fizeram, em uma ou duas frases. */
export function tellNews(move: PlayedElementMove, mine: boolean, player: Color): string {
  const [first] = move.events;
  const who = mine ? "You" : "Your opponent";
  const does = first && { ignite: "lit a fire on", splash: "splashed", freeze: "froze", strike: "struck" }[first.kind as string];
  return [does && `${who} ${does} ${move.cast}.`, ...tellBoard(move.after, player)].filter(Boolean).join(" ");
}

function tellBoard(events: readonly BoardEvent[], player: Color) {
  const burnt = events.map((event) => {
    if (event.kind !== "burn" || !event.piece) return "";
    const owner = event.piece < "a" === (player === "white") ? "your" : "their";
    return `The fire burned ${owner} ${PIECES[event.piece.toLowerCase()]} on ${event.square}.`;
  });
  const has = (kind: BoardEvent["kind"]) => events.some((event) => event.kind === kind);
  return [...burnt, has("tide") && "The tide rolled through.", has("rock") && "Icebergs rose.", has("strike") && "Lightning struck the board."];
}

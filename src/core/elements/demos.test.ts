import { describe, expect, it } from "vitest";
import { demoOf, type Show } from "./demos";
import { ELEMENTS, type BoardEvent } from "./elements";
import { SCENES } from "./map";

const PROMISED: Record<Show, BoardEvent["kind"][]> = {
  fire: ["ignite", "burn"],
  water: ["splash", "push"],
  ice: ["freeze"],
  lightning: ["strike", "bolt", "stun"],
  volcano: ["burn"],
  sea: ["tide", "drift"],
  glacier: ["rock"],
  storm: ["strike", "stun"],
};

describe("demonstrações", () => {
  it.each([...ELEMENTS, ...SCENES])("%s mostra o que promete", (show) => {
    const frames = demoOf(show);
    const told = frames.at(-1)!.moves.slice(frames[0].moves.length).flatMap(({ events, after }) => [...events, ...after]);
    for (const kind of PROMISED[show]) expect(told.map((event) => event.kind)).toContain(kind);
  });
});

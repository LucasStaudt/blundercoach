import { describe, expect, it } from "vitest";
import { demoOf } from "./demos";
import { ELEMENTS } from "./elements";
import { MAP_EVENTS } from "./map";

describe("demonstrações", () => {
  it.each([...ELEMENTS, ...MAP_EVENTS])("%s mostra o que promete", (show) => {
    const frames = demoOf(show);
    const told = frames.at(-1)!.moves.slice(frames[0].moves.length).flatMap(({ events, after }) => [...events, ...after]);
    const promised = { fire: "burn", water: "push", earth: "rock", air: "fly", volcano: "burn", river: "drift", quake: "rock", whirlwind: "carry" }[show];
    expect(told.map(({ kind }) => kind)).toContain(promised);
  });
});

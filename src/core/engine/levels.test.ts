import { describe, expect, it } from "vitest";
import { LEVELS, nearestLevel } from "./levels";

describe("níveis", () => {
  it("ficam mais fortes na ordem em que aparecem", () => {
    const ratings = LEVELS.map(({ rating }) => rating);
    expect(ratings).toEqual([...ratings].sort((a, b) => a - b));
  });

  it("os comuns calculam mais e acham mais o melhor lance conforme sobem", () => {
    const usual = LEVELS.filter(({ id }) => id !== "trapster").map(({ sight }) => sight);
    for (const [index, sight] of usual.slice(1).entries()) {
      expect(sight.grip).toBeGreaterThan(usual[index].grip);
      expect(sight.reach[0]).toBeLessThan(usual[index].reach[0]);
    }
  });

  it("sugere o adversário comum de rating mais próximo", () => {
    expect([0, 1480, 3000].map((rating) => nearestLevel(rating).id)).toEqual(["beginner", "tournament", "expert"]);
  });
});

import { describe, expect, it } from "vitest";
import { isProvisional, startRating, updateRating } from "./glicko";

describe("rating", () => {
  it("confere com o exemplo publicado por Glickman, uma partida por vez", () => {
    const after = updateRating({ value: 1500, deviation: 200 }, { value: 1400, deviation: 30 }, "win");
    expect(after.value).toBeCloseTo(1563.6, 0);
    expect(after.deviation).toBeCloseTo(175.2, 0);
  });

  it("sobe ao vencer, desce ao perder e quase não muda contra quem é muito mais fraco", () => {
    const me = startRating(1480);
    const bot = { value: 1300, deviation: 100 };
    expect(updateRating(me, bot, "win").value).toBeGreaterThan(me.value);
    expect(updateRating(me, bot, "loss").value).toBeLessThan(me.value);
    expect(updateRating(me, { value: 400, deviation: 100 }, "win").value - me.value).toBeLessThan(5);
  });

  it("mexe menos conforme as partidas passam e deixa de ser provisório", () => {
    const bot = { value: 1000, deviation: 100 };
    let rating = startRating(1000);
    const first = updateRating(rating, bot, "win").value - rating.value;
    for (let game = 0; game < 20; game++) rating = updateRating(rating, bot, game % 2 ? "win" : "loss");
    expect(isProvisional(startRating(1000))).toBe(true);
    expect(isProvisional(rating)).toBe(false);
    expect(updateRating(rating, bot, "win").value - rating.value).toBeLessThan(first / 3);
  });

  it("não passa do mínimo", () => {
    expect(updateRating(startRating(100), { value: 100, deviation: 100 }, "loss").value).toBe(100);
  });
});

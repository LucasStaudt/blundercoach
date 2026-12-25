import { describe, expect, it } from "vitest";
import { countSeriousMistakes, marksFor } from "./marks";

describe("marcas", () => {
  it("conta só os erros de quem está sendo avaliado", () => {
    // Brancas entregam uma peça no segundo lance, e as pretas devolvem.
    const scores = [20, 20, 30, -400, 50];
    expect(countSeriousMistakes(scores, true)).toBe(1);
    expect(countSeriousMistakes(scores.map((score) => -score), false)).toBe(1);
  });

  it("não reclama de perder um pouco com a partida já ganha", () => {
    expect(countSeriousMistakes([1500, 1100], true)).toBe(0);
  });

  it("rende três marcas sem erro grave, duas com até dois e uma com mais", () => {
    expect([0, 1, 2, 3, 9].map(marksFor)).toEqual([3, 2, 2, 1, 1]);
  });
});

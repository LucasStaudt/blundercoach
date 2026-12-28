import { describe, expect, it } from "vitest";
import { EMPTY_ARSENAL, mergeArsenal, nextElement, parseArsenal, unlocked, winElement, type Arsenal } from "./arsenal";
import { ELEMENTS } from "./elements";

const none = { games: [] };
const win = { at: 1, level: "club", outcome: "win", rating: 1200 } as const;

describe("elementos ganhos", () => {
  it("começa com fogo e água e ganha um por vitória, até ter todos", () => {
    let arsenal = EMPTY_ARSENAL;
    expect(unlocked(arsenal)).toEqual(["fire", "water"]);
    for (const element of ["ice", "lightning"]) {
      expect(nextElement(arsenal)).toBe(element);
      arsenal = winElement(arsenal);
      expect(unlocked(arsenal)).toContain(element);
    }
    expect(nextElement(arsenal)).toBeNull();
    expect(winElement(arsenal)).toBe(arsenal);
  });

  it("lê o que foi salvo, sem elemento que a pessoa não ganhou", () => {
    const saved: Arsenal = { won: 1, element: "ice", at: 5 };
    expect(parseArsenal(saved, none)).toEqual(saved);
    expect(parseArsenal({ ...saved, element: "lightning" }, none)).toEqual({ ...EMPTY_ARSENAL, won: 1 });
    expect(parseArsenal(undefined, none)).toEqual(EMPTY_ARSENAL);
    const hostile = { won: 1e300, element: "x".repeat(9999), at: -1 } as unknown as Arsenal;
    expect(parseArsenal(hostile, none)).toEqual({ ...EMPTY_ARSENAL, won: 2 });
    // A primeira versão guardava um elemento por peça.
    const older = { won: 4, army: { p: "earth" }, at: 5 } as unknown as Arsenal;
    expect(parseArsenal(older, none)).toEqual({ ...EMPTY_ARSENAL, won: 2 });
    expect(parseArsenal({ won: 0.5 }, none).won).toBe(0);
  });

  it("dá os elementos de quem já tinha vencido antes", () => {
    expect(parseArsenal(undefined, { games: [win, { ...win, outcome: "loss" }, win] }).won).toBe(2);
    expect(parseArsenal(undefined, { games: Array(20).fill(win) }).won).toBe(ELEMENTS.length - 2);
  });

  it("junta dois aparelhos com o elemento mais novo e tudo o que foi ganho", () => {
    const phone = { ...EMPTY_ARSENAL, won: 2 };
    const computer: Arsenal = { won: 1, element: "ice", at: 9 };
    expect(mergeArsenal(phone, computer)).toEqual({ ...computer, won: 2 });
    expect(mergeArsenal(computer, phone)).toEqual({ ...computer, won: 2 });
  });
});

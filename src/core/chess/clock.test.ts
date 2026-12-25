import { describe, expect, it } from "vitest";
import { createClock, formatTime, giveTurn, outcomeOnTime, pressClock, timeLeft } from "./clock";
import { createGame } from "./game";

describe("relógio", () => {
  const opened = pressClock(createClock({ minutes: 1, increment: 2 }), "white", 1000);

  it("começa a contar só depois do primeiro lance", () => {
    expect(timeLeft(createClock({ minutes: 1, increment: 2 }), "white", 99_999)).toBe(60_000);
    expect(opened.left.white).toBe(60_000);
    expect(timeLeft(opened, "black", 6000)).toBe(55_000);
  });

  it("para quem jogou e soma o acréscimo", () => {
    const next = pressClock(opened, "black", 6000);
    expect(next.left.black).toBe(57_000);
    expect(timeLeft(next, "white", 7000)).toBe(59_000);
    expect(timeLeft(next, "white", 999_999)).toBe(0);
  });

  it("voltar lance não devolve tempo nem dá acréscimo", () => {
    const back = giveTurn(opened, "white", 6000);
    expect(back.left.black).toBe(55_000);
    expect(back.running).toBe("white");
  });

  it("sem tempo, só empata se o outro tiver apenas o rei", () => {
    expect(outcomeOnTime(createGame(), "white")).toBe("loss");
    expect(outcomeOnTime(createGame("4k3/8/8/8/8/8/P7/4K3 w - - 0 1"), "white")).toBe("draw");
  });

  it("mostra minutos, segundos e décimos no fim", () => {
    expect([600_000, 65_000, 10_000, 9_450, 0].map(formatTime)).toEqual(["10:00", "1:05", "0:10", "0:09.4", "0:00.0"]);
  });
});

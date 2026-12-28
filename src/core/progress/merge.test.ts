import { describe, expect, it } from "vitest";
import { settle } from "../badges/record";
import { LEVELS } from "../engine/levels";
import { mergeProgress } from "./merge";
import { award, chooseStart, EMPTY_PROGRESS, recordGame, recordMarks } from "./progress";

const phone = settle(award(EMPTY_PROGRESS, recordGame(chooseStart(EMPTY_PROGRESS, 800), LEVELS[1], "win", 10)), 10);
const computer = recordMarks(
  recordGame(recordGame(chooseStart(EMPTY_PROGRESS, 1200), LEVELS[3], "win", 5), LEVELS[3], "loss", 20),
  "learner",
  3,
);

describe("juntar progresso", () => {
  it("guarda todas as partidas em ordem e as melhores marcas", () => {
    const merged = mergeProgress(phone, computer);
    expect(merged.games.map(({ at }) => at)).toEqual([5, 10, 20]);
    expect(merged.marks).toEqual({ learner: 3, club: 1 });
  });

  it("fica com o rating mais certo, em qualquer ordem", () => {
    expect(mergeProgress(phone, computer).rating).toEqual(computer.rating);
    expect(mergeProgress(computer, phone).rating).toEqual(computer.rating);
  });

  it("não muda nada quando os dois lados são iguais ou um está vazio", () => {
    expect(mergeProgress(phone, phone)).toEqual(phone);
    expect(mergeProgress(EMPTY_PROGRESS, phone)).toEqual(phone);
  });
});

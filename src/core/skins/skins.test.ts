import { describe, expect, it } from "vitest";
import { settle } from "../badges/record";
import { DUEL_IDS } from "../chess/duel";
import { LEVELS } from "../engine/levels";
import { mergeProgress } from "../progress/merge";
import { EMPTY_PROGRESS, parseProgress, recordMarks, type Progress } from "../progress/progress";
import { chooseSet, chosenSet, newSets, receiveSets, SETS } from "./skins";

const names = (progress: Progress) => newSets(progress).map(({ id }) => id);
const winner: Progress = { ...EMPTY_PROGRESS, road: { hero: null, won: ["kid", "bishop", "master"] } };
const trapped = recordMarks(EMPTY_PROGRESS, "trapster", 1);

describe("conjuntos de peças", () => {
  it("quem está começando tem só o do clube", () => {
    expect(names(EMPTY_PROGRESS)).toEqual([]);
    expect(chosenSet(EMPTY_PROGRESS)).toBe("club");
  });

  it("um progresso antigo, sem este campo, recebe o que já tinha ganhado", () => {
    const old = parseProgress(JSON.stringify({ version: 1, points: 0, marks: { trapster: 2 }, road: { won: winner.road.won } }));
    // Os três duelos valem 90 pontos, e as marcas, 20: já dá nível 3.
    expect(names(old)).toEqual(["pixels", "kitties", "ghosts"]);
  });

  it("quem fez tudo tem todos, e quem não fez nada não tem nenhum outro", () => {
    const marks = Object.fromEntries(LEVELS.map(({ id }) => [id, 3]));
    const all: Progress = { ...EMPTY_PROGRESS, points: 5000, marks, road: { hero: null, won: DUEL_IDS } };
    expect(names(all)).toEqual(SETS.slice(1).map(({ id }) => id));
  });

  it("só usa o que é da pessoa", () => {
    expect(chosenSet(chooseSet(EMPTY_PROGRESS, "invaders", 5))).toBe("club");
    expect(chosenSet(chooseSet(winner, "kitties", 5))).toBe("kitties");
  });

  it("deixa de ser novo depois de visto, e volta igual depois de salvo", () => {
    const seen = chooseSet(receiveSets(winner), "kitties", 5);
    expect(names(seen)).toEqual([]);
    expect(receiveSets(seen)).toBe(seen);
    expect(parseProgress(JSON.stringify(seen)).pieces).toEqual(seen.pieces);
  });

  it("juntar dois aparelhos soma os conjuntos e fica com a escolha mais nova", () => {
    const phone = chooseSet(receiveSets(winner), "kitties", 5);
    const computer = chooseSet(receiveSets(trapped), "ghosts", 9);
    for (const merged of [mergeProgress(phone, computer), mergeProgress(computer, phone)]) {
      expect(merged.pieces).toEqual({ chosen: "ghosts", at: 9, received: ["kitties", "ghosts"] });
    }
    expect(mergeProgress(phone, phone)).toEqual(settle({ ...phone, points: 90 }));
  });
});

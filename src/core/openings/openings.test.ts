import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { commonMoves, isKnown, nameOf, popularityOf, unpackBook } from "./book";
import { familyOf, FAMILIES_WITH_IDEAS } from "./ideas";
import { judge } from "./judge";
import { COURSES, mergeAnswers, nextQuestion, parseAnswers, recordOpening, type OpeningAnswer } from "./training";

const packed = JSON.parse(readFileSync("public/openings.json", "utf8"));
const book = unpackBook(packed);
const [e4, , , , vsE4] = COURSES;
const DAY = 86_400_000;

describe("livro de aberturas", () => {
  it("conhece nomes, respostas e ordens de lances diferentes", () => {
    expect(nameOf(book, ["e4", "c5"])).toBe("Sicilian Defense");
    expect(commonMoves(book, ["e4"], 4)).toEqual(["e5", "c5", "e6", "d5"]);
    expect(nameOf(book, ["Nf3", "c5", "e4"])).toBe(nameOf(book, ["e4", "c5", "Nf3"]));
    expect(isKnown(book, ["e4", "e5", "Ke2", "Ke7", "Ke3"])).toBe(false);
    expect(nameOf(book, ["e4", "c5", "h4", "h5", "Rh3"])).toMatch(/^Sicilian Defense: Myers/);
  });

  it("conta quanto cada resposta é jogada e quanto vence", () => {
    const replies = popularityOf(book, ["e4"], "black");
    expect(replies[0].move).toBe("e5");
    expect(replies[0].share).toBeGreaterThan(0.4);
    expect(replies.reduce((sum, { share }) => sum + share, 0)).toBeLessThanOrEqual(1);
    for (const { wins } of replies) if (wins !== null) expect(Math.abs(wins - 0.47)).toBeLessThan(0.2);
    expect(replies.at(-1)!.wins).toBeNull();
    // Posição rara demais para dizer alguma coisa.
    expect(popularityOf(book, ["e4", "c5", "h4", "h5", "Rh3"], "black")).toEqual([]);
  });

  it("não chama de conhecido um lance que é só comum", () => {
    expect(commonMoves(book, ["e4", "e6"])).toContain("Bc4");
    expect(isKnown(book, ["e4", "e6", "Bc4"])).toBe(false);
  });

  it("só tem ideias de famílias que existem na base", () => {
    const families = new Set(packed.names.map(familyOf));
    expect(FAMILIES_WITH_IDEAS.filter((family) => !families.has(family))).toEqual([]);
  });
});

describe("treino de aberturas", () => {
  it("volta e tenta outro lance antes de seguir adiante", () => {
    let answers: OpeningAnswer[] = [];
    const asked: string[] = [];
    for (let turn = 0; turn < 9; turn++) {
      const { path } = nextQuestion(book, answers, e4, 0)!;
      asked.push(path.join(" "));
      answers = recordOpening(answers, path, "Nf3", true, 0);
    }
    expect(asked.slice(0, 3)).toEqual(["e4 e5", "e4 c5", "e4 e6"]);
    expect(asked[8]).toMatch(/^e4 e5 Nf3 \S+$/);
  });

  it("de pretas, começa pela resposta ao primeiro lance", () => {
    expect(nextQuestion(book, [], vsE4, 0)).toEqual({ path: ["e4"], review: false });
    const answers = recordOpening([], ["e4"], "c5", true, 0);
    expect(nextQuestion(book, answers, vsE4, 0)!.path.slice(0, 2)).toEqual(["e4", "c5"]);
    expect(nextQuestion(book, answers, e4, 0)!.path).toEqual(["e4", "e5"]);
  });

  it("repete logo o erro e espera mais a cada acerto", () => {
    const missed = recordOpening([], ["e4", "e5"], "Nf3", false, 0);
    expect(nextQuestion(book, missed, e4, 0)!.review).toBe(false);
    expect(nextQuestion(book, missed, e4, 11 * 60_000)).toEqual({ path: ["e4", "e5"], review: true });
    const twice = recordOpening(recordOpening([], ["e4", "e5"], "Nf3", true, 0), ["e4", "e5"], "Nf3", true, DAY);
    expect(twice[0].streak).toBe(2);
    expect(nextQuestion(book, twice, e4, 3 * DAY)!.review).toBe(false);
    expect(nextQuestion(book, twice, e4, 4 * DAY)!.review).toBe(true);
  });

  it("junta dois aparelhos e ignora dados estragados", () => {
    const old = recordOpening([], ["e4", "e5"], "Nf3", true, 1);
    const recent = recordOpening([], ["e4", "e5"], "Bc4", false, 2);
    expect(mergeAnswers(old, recent)).toEqual(recent);
    expect(mergeAnswers(recent, old)).toEqual(recent);
    expect(parseAnswers(JSON.parse(JSON.stringify(old)))).toEqual(old);
    expect(parseAnswers([null, { path: 1 }, "x"])).toEqual([]);
    expect(parseAnswers(undefined)).toEqual([]);
  });
});

describe("avaliar a resposta", () => {
  const fen = "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2";
  const candidates = [
    { move: "g1f3", scores: [30], line: ["g1f3", "b8c6"] },
    { move: "f2f4", scores: [-40], line: ["f2f4", "e5f4"] },
    { move: "d1g4", scores: [-60], line: ["d1g4", "g8f6"] },
  ];

  it("dá mais folga a lances conhecidos", () => {
    expect(judge(fen, candidates, "g1f3", true).right).toBe(true);
    expect(judge(fen, candidates, "f2f4", true).right).toBe(true);
    expect(judge(fen, candidates, "d1g4", false)).toEqual({
      right: false,
      fact: { kind: "worse-position", reply: "Nf6" },
    });
  });
});

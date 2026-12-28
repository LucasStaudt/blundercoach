import { describe, expect, it } from "vitest";
import { createGame, playNotation, type Game } from "../chess/game";
import { LEVELS } from "../engine/levels";
import type { Candidate, Sight } from "../engine/sight";
import { moveOdds } from "../engine/sight";
import { studyMove, type Study } from "./analysis";
import type { FactKind } from "./facts";
import { weakSpots } from "./focus";
import { EMPTY_COACH, type CoachProgress } from "./habits";
import { chooseCoachMove } from "./steer";
import { lessonsOf, levelFor, packTraining, shouldStop, tellsSomething, testResult, unpackTraining, type Stop, type Training } from "./training";

const play = (...moves: string[]) => moves.reduce<Game>((game, move) => playNotation(game, move)!, createGame());
const study = (ply: number, loss: number, kind: FactKind = "loose-piece", teachable = true): Study => ({
  loss, teachable, reply: null,
  mistake: {
    ply, fen: createGame().fen, played: { from: "g2", to: "g4", notation: "g4" }, good: ["e2e4"], difficulty: 900,
    fact: { kind, reply: "e5" } as Study["mistake"]["fact"],
  },
});
const stop = (ply: number, loss: number, end: Stop["end"] = "fixed"): Stop => ({ mistake: study(ply, loss).mistake, loss, end });
const training = (change: Partial<Training> = {}): Training => ({
  player: "white", level: LEVELS[2], focus: ["fork"], game: play("e4", "e5"), stops: [], tests: [], ...change,
});

describe("quando parar a partida", () => {
  it("para no ponto fraco e no erro grande, e deixa respirar entre os outros", () => {
    expect(shouldStop(study(10, 0.12, "fork"), training())).toBe(true);
    expect(shouldStop(study(10, 0.12), training())).toBe(false);
    expect(shouldStop(study(10, 0.2), training())).toBe(true);
    expect(shouldStop(study(10, 0.2), training({ stops: [stop(6, 0.2)] }))).toBe(false);
    expect(shouldStop(study(10, 0.2), training({ stops: [stop(6, 0.2, "passed-over")] }))).toBe(true);
    expect(shouldStop(study(10, 0.4), training({ stops: [stop(8, 0.2)] }))).toBe(true);
  });

  it("não para por algo que só o computador veria, nem sem fim", () => {
    expect(shouldStop(study(10, 0.4, "fork", false), training())).toBe(false);
    expect(shouldStop(study(90, 0.4), training({ stops: Array.from({ length: 8 }, (_, i) => stop(i * 10, 0.4)) }))).toBe(false);
  });

  it("um teste só diz algo quando a pessoa passou ou caiu nele", () => {
    expect(testResult("fork", null)).toBe(true);
    expect(testResult("fork", study(1, 0.05))).toBe(true);
    expect(testResult("fork", study(1, 0.2, "fork"))).toBe(false);
    expect(testResult("fork", study(1, 0.2))).toBeNull();
  });
});

describe("partida-treino", () => {
  it("leva para o caderno os três piores, na ordem da partida", () => {
    const stops = [stop(2, 0.5), stop(4, 0.1), stop(6, 0.3), stop(8, 0.4)];
    expect(lessonsOf({ stops }).map(({ ply }) => ply)).toEqual([2, 6, 8]);
  });

  it("curta e sem erro não conta como partida limpa", () => {
    expect(tellsSomething(training())).toBe(false);
    expect(tellsSomething(training({ stops: [stop(0, 0.2)] }))).toBe(true);
  });

  it("continua depois de recarregar, e recusa o que estiver estragado", () => {
    const saved = training({ pendingTest: "fork", focus: ["loose-piece", "allowed-mate"], stops: [stop(0, 0.2)], tests: [{ at: 1, kind: "fork", passed: true }] });
    expect(unpackTraining(packTraining(saved))).toEqual(saved);
    expect(unpackTraining(packTraining(saved).replace('"moves":[{"from":"e2"', '"moves":[{"from":"a1"'))).toBeNull();
    expect(unpackTraining('{"level":"club"}')).toBeNull();
    expect(unpackTraining(null)).toBeNull();
  });

  it("a força acompanha a pessoa e não passa das pontas", () => {
    expect(levelFor(1280, "even").id).toBe("club");
    expect(levelFor(1280, "harder").id).toBe("tournament");
    expect(levelFor(300, "easier").id).toBe("beginner");
    expect(levelFor(2500, "harder").id).toBe("expert");
  });
});

describe("pontos fracos", () => {
  const coach = (...games: FactKind[][]): CoachProgress => ({
    ...EMPTY_COACH,
    games: games.map((kinds, at) => ({ id: `g${at}`, at, mistakes: kinds.map((kind, ply) => ({ ply, kind, solved: null })) })),
  });

  it("com uma partida é palpite, com três e repetição é certeza", () => {
    expect(weakSpots(EMPTY_COACH, [])).toEqual([]);
    expect(weakSpots(coach(["fork"]), [])).toMatchObject([{ kind: "fork", games: 1, of: 1, sure: false }]);
    const spots = weakSpots(coach(["fork"], ["loose-piece"], ["loose-piece", "worse-position"]), []);
    expect(spots.map(({ kind, sure }) => [kind, sure])).toEqual([["loose-piece", true], ["fork", false]]);
  });

  it("passar nos testes tira o assunto da frente, e cair mantém", () => {
    const seen = coach(["fork", "loose-piece"], ["fork", "loose-piece"], ["fork", "loose-piece"]);
    const trials = (kind: FactKind, passed: boolean) => Array.from({ length: 6 }, (_, at) => ({ at, kind, passed }));
    expect(weakSpots(seen, trials("fork", false))[0].kind).toBe("fork");
    expect(weakSpots(seen, trials("fork", true))[0]).toMatchObject({ kind: "loose-piece" });
  });
});

describe("como o treinador escolhe o lance", () => {
  const sight: Sight = { reach: [0.5, 0.5], grip: 1, instinct: {} };
  const line = (move: string, score: number, ...rest: string[]): Candidate => ({ move, scores: [score], line: [move, ...rest] });

  it("as chances de todos os lances somam um, e o melhor vale mais", () => {
    const odds = moveOdds(createGame().fen, [line("e2e4", 50), line("g2g4", -150)], sight);
    expect(odds[0] + odds[1]).toBeCloseTo(1);
    expect(odds[0]).toBeGreaterThan(odds[1]);
  });

  it("só procura testes quando sabe o que testar, e nunca entregando a partida", async () => {
    const fen = "4k3/8/8/8/8/5n2/P6P/4K2R b - - 0 1";
    const asked: string[] = [];
    const engine = {
      candidates: async (position: string) => {
        asked.push(position);
        return [];
      },
    };
    const base = { engine, fen, coach: sight, person: sight, random: () => 0 };
    const candidates = [line("e8e7", 0), line("e8d7", 0)];
    expect((await chooseCoachMove({ ...base, candidates, focus: [] })).testing).toBeNull();
    expect(asked).toHaveLength(0);
    await chooseCoachMove({ ...base, candidates: [line("e8e7", 0), line("e8d7", -900)], focus: ["fork"] });
    // O lance que entrega a partida nem é olhado.
    expect(asked).toHaveLength(1);
    await chooseCoachMove({ ...base, candidates: [line("e8e7", 2000), line("e8d7", 1900)], focus: ["fork"] });
    expect(asked).toHaveLength(1);
  });

  it("um lance olhado de perto traz a resposta que o castiga", () => {
    const fen = "4k3/8/8/8/8/2b5/8/R3K2N w - - 0 1";
    const candidates = [line("e1e2", 100, "c3a1"), line("e1f1", -400, "c3a1", "h1g3")];
    const found = studyMove(fen, 0, { from: "e1", to: "f1", notation: "Kf1" }, candidates)!;
    expect(found.reply).toBe("c3a1");
    expect(found.loss).toBeGreaterThan(0.3);
    expect(studyMove(fen, 0, { from: "e1", to: "e2", notation: "Ke2" }, candidates)).toBeNull();
  });
});

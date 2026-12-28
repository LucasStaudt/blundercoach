import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { COSTS, ELEMENTS, type Element, type ElementMove } from "./elements";
import {
  castOn,
  checkedKingOf,
  createElementGame,
  elementGameFrom,
  energyOf,
  heldOf,
  movesOf,
  outcomeOfElements,
  playElementMove,
  positionOf,
  resultOfElements,
  rewindElements,
  targetsOf,
  terrainOf,
  type ElementGame,
} from "./game";
import { LivingMap, SCENE_EVENT, SCENES, type Scene } from "./map";
import { isAttacked, squareOf } from "./position";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/** Uma partida com o tabuleiro quieto. As duas barras começam cheias, a não ser que se diga o contrário. */
function quiet(element: Element, fen = START, energy = 9): ElementGame {
  const game = createElementGame({ white: element, black: element }, "sea", null, fen);
  return { ...game, positions: [{ ...positionOf(game), energy: [energy, energy] }] };
}

const move = (game: ElementGame, from: string, to: string, cast?: string) => {
  const next = playElementMove(game, { from, to, ...(cast && { cast }) });
  expect(next, `${from}${to} em ${game.fen}`).not.toBeNull();
  return next!;
};
const board = (game: ElementGame) => game.fen.split(" ")[0];
const can = (game: ElementGame, from: string, to: string) =>
  movesOf(positionOf(game)).some((one) => one.from === from && one.to === to);
const ground = (game: ElementGame, square: string) => terrainOf(positionOf(game)).get(square);
const held = (game: ElementGame) => Object.fromEntries(heldOf(positionOf(game)));

function randomFrom(seed: number) {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

describe("o xadrez por baixo dos elementos", () => {
  it("sem usar poder, tem os mesmos lances do chess.js, escritos do mesmo jeito", () => {
    const random = randomFrom(11);
    const text = (one: { from: string; to: string; promotion?: string }) => `${one.from}${one.to}${one.promotion ?? ""}`;
    for (let round = 0; round < 4; round++) {
      const chess = new Chess();
      let game = createElementGame({ white: "fire", black: "ice" }, "sea", null);
      for (let ply = 0; ply < 90 && !chess.isGameOver(); ply++) {
        const known = chess.moves({ verbose: true });
        expect(movesOf(positionOf(game)).map(text).sort(), chess.fen()).toEqual(known.map(text).sort());
        const { from, to, promotion, san } = known[Math.floor(random() * known.length)];
        chess.move(san);
        game = playElementMove(game, { from, to, ...(promotion && { promotion: promotion as "q" }) })!;
        // Um poder ainda pode salvar de um mate, então só o fim da anotação pode mudar.
        expect(game.moves.at(-1)!.notation.replace(/[+#]/, "")).toBe(san.replace(/[+#]/, ""));
      }
    }
  }, 30_000);
});

describe("barra de energia", () => {
  it("enche a cada lance, mais ainda ao capturar, e para quando está cheia", () => {
    let game = createElementGame({ white: "water", black: "fire" }, "sea", null);
    expect(energyOf(game, "white")).toBe(0);
    expect(targetsOf(game)).toEqual([]);
    for (const [from, to] of [["e2", "e4"], ["d7", "d5"], ["e4", "d5"], ["g8", "f6"]]) game = move(game, from, to);
    expect(energyOf(game, "white")).toBe(3);
    expect(energyOf(game, "black")).toBe(2);
    for (let round = 0; round < 5; round++) {
      for (const [from, to] of [["b1", "c3"], ["b8", "c6"], ["c3", "b1"], ["c6", "b8"]]) game = move(game, from, to);
    }
    expect(energyOf(game, "white")).toBe(COSTS.water);
  });

  it("o poder vem junto com o lance, esvazia a barra, e voltar o lance a enche de novo", () => {
    const game = quiet("fire");
    const after = move(game, "e2", "e4", "e6");
    expect(after.moves).toHaveLength(1);
    expect(after.moves[0].notation).toBe("Fire e6, e4");
    expect(energyOf(after, "white")).toBe(1);
    expect(targetsOf(rewindElements(after, 0))).toContain("e6");
    expect(playElementMove(createElementGame({ white: "fire", black: "ice" }, "sea", null), { from: "e2", to: "e4", cast: "e6" })).toBeNull();
  });
});

describe("poderes", () => {
  it("o fogo avisa, espera a resposta, queima quem ficou e fecha a casa por um tempo", () => {
    const game = move(quiet("fire", "4k3/8/8/3n4/8/8/P7/4K3 w - - 0 1"), "a2", "a3", "d5");
    expect(ground(game, "d5")).toMatchObject({ kind: "warning", of: "fire", in: 1 });
    const stayed = move(game, "e8", "e7");
    expect(stayed.moves[1].after).toContainEqual({ kind: "burn", square: "d5", piece: "n" });
    expect(board(stayed)).toBe("8/4k3/8/8/8/P7/8/4K3");
    const fled = move(game, "d5", "f4");
    expect(board(fled)).toContain("5n2");
    for (const square of ["c5", "d5", "e5"]) expect(ground(fled, square)).toEqual({ kind: "fire" });
  });

  it("o fogo só pega no meio do tabuleiro, e o rei o apaga com os pés", () => {
    expect(targetsOf(quiet("fire")).every((square) => /[3-6]/.test(square))).toBe(true);
    const game = move(quiet("fire", "8/4k3/8/8/8/8/P7/4K3 w - - 0 1"), "a2", "a3", "d6");
    expect(move(game, "e7", "d6").moves[1].after).toContainEqual({ kind: "fizzle", square: "d6" });
  });

  it("a água empurra para longe os inimigos em volta e apaga o fogo", () => {
    const game = move(quiet("water", "4k3/8/8/2n1p3/8/3p4/8/6K1 w - - 0 1"), "g1", "h1", "d4");
    expect(board(game)).toBe("4k3/8/1n3p2/8/8/8/3p4/7K");
    const { map, ...start } = positionOf(quiet("water", "4k3/8/8/2n5/8/8/8/6K1 w - - 0 1"));
    const lit = { ...quiet("water"), positions: [{ ...start, map, embers: [{ square: squareOf("d4"), at: 2, until: 6 }] }] };
    expect(move(lit, "g1", "h1", "d4").moves[0].events).toContainEqual({ kind: "douse", square: "d4" });
  });

  it("a água não pode abrir um xeque no outro rei", () => {
    // Tirar o peão de e5 daria a coluna para a torre com o rei preto ainda sem vez.
    const game = quiet("water", "4k3/8/8/4p3/8/8/8/4R1K1 w - - 0 1");
    expect(targetsOf(game)).not.toContain("d5");
    expect(targetsOf(game)).toContain("e4");
  });

  it("o gelo para uma peça por duas respostas, e ela não protege nem dá xeque", () => {
    let game = move(quiet("ice", "4k3/8/8/8/4r3/8/4N3/4K3 w - - 0 1"), "e2", "c3", "e4");
    expect(held(game)).toEqual({ e4: "ice" });
    expect(can(game, "e4", "e5")).toBe(false);
    game = move(game, "e8", "d8");
    game = move(game, "e1", "f1");
    expect(can(game, "e4", "e5")).toBe(false);
    game = move(move(game, "d8", "c8"), "f1", "g1");
    expect(held(game)).toEqual({});
  });

  it("o raio pula por até três peças perto umas das outras, por uma resposta", () => {
    const game = move(quiet("lightning", "4k3/8/6n1/4n3/2n5/n7/8/6K1 w - - 0 1"), "g1", "h1", "a3");
    expect(held(game)).toEqual({ a3: "lightning", c4: "lightning", e5: "lightning" });
    expect(held(move(move(game, "e8", "e7"), "h1", "g1"))).toEqual({});
  });
});

describe("cenários", () => {
  it("avisam uma rodada antes, mudam a cada quatro e são iguais para os dois lados", () => {
    for (const scene of SCENES) {
      for (let seed = 0; seed < 25; seed++) {
        const map = new LivingMap(scene, seed);
        expect(map.coming(5)).toBeNull();
        expect(map.coming(6)).toBe(map.active(8));
        expect(map.active(7)).toBeNull();
        expect(new LivingMap(scene, seed).active(24)).toEqual(map.active(24));
        for (const { squares, kind } of [8, 16, 24].map((ply) => map.active(ply)!)) {
          expect(kind).toBe(SCENE_EVENT[scene]);
          expect(squares.every((square) => square >= 16 && square < 48)).toBe(true);
          expect(new Set(squares).size).toBe(squares.length);
          const ranks = squares.map((square) => square >> 3);
          expect(ranks.map((rank) => 7 - rank).sort()).toEqual([...ranks].sort());
        }
      }
    }
  });

  /** Só os reis andam, até a hora de o tabuleiro agir. */
  const toldBy = (scene: Scene, fen: string) => {
    let game = createElementGame({ white: "fire", black: "fire" }, scene, 7, fen);
    const walk = [["a1", "b1"], ["a8", "b8"], ["b1", "a1"], ["b8", "a8"]];
    while (game.moves.length < 8) game = move(game, ...(walk[game.moves.length % 4] as [string, string]));
    return game.moves.at(-1)!.after.map(({ kind }) => kind);
  };

  it("a lava queima, a maré leva uma fila junto, o gelo sobe e o raio atordoa", () => {
    const empty = "k7/8/8/8/8/8/8/K7 w - - 0 1";
    expect(toldBy("volcano", empty)).toEqual(Array(4).fill("burn"));
    expect(toldBy("glacier", empty)).toEqual(Array(4).fill("rock"));
    expect(toldBy("storm", empty)).toEqual(Array(4).fill("strike"));
    expect(toldBy("sea", "k7/8/8/3nn3/3NN3/8/8/K7 w - - 0 1")).toEqual(["tide", ...Array(4).fill("drift")]);
  });
});

describe("partidas", () => {
  it("dão mate quando a pedra some e o rei não tem para onde ir", () => {
    // Não é xeque ainda, mas a pedra de a7 cai no próximo lance e nada impede a torre.
    const game = quiet("fire", "k7/7p/1Q6/8/8/8/8/R3K3 b - - 0 1", 0);
    const { marks } = positionOf(game);
    marks[squareOf("a7")] = 1;
    expect(checkedKingOf(game)).toBeNull();
    expect(resultOfElements(game)).toEqual({ kind: "checkmate", winner: "white" });
    marks[squareOf("a7")] = 9;
    expect(resultOfElements(game)).toEqual({ kind: "playing" });
  });

  it("não acabam enquanto um poder ainda salva do mate", () => {
    const mated = "R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1";
    expect(resultOfElements(quiet("ice", mated, 0)).kind).toBe("checkmate");
    const saved = quiet("ice", mated);
    expect(resultOfElements(saved)).toEqual({ kind: "playing" });
    expect(targetsOf(saved)).toEqual(["a8"]);
    expect(movesOf(castOn(saved, "a8")!.position).length).toBeGreaterThan(0);
  });

  it("inteiras e ao acaso não saem das regras, e se refazem iguais", () => {
    const random = randomFrom(99);
    const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)];
    for (let round = 0; round < 24; round++) {
      const elements = { white: pick(ELEMENTS), black: pick(ELEMENTS) };
      const scene = SCENES[round % 4];
      let game = createElementGame(elements, scene, round * 7919);
      while (!outcomeOfElements(game, "white") && game.moves.length < 100) {
        const targets = targetsOf(game);
        const plain = movesOf(positionOf(game));
        const cast = targets.length > 0 && (plain.length === 0 || random() < 0.5) ? pick(targets) : undefined;
        const chosen: ElementMove = pick(cast ? movesOf(castOn(game, cast)!.position) : plain);
        const before = positionOf(game).board.filter(Boolean).length;
        game = playElementMove(game, { ...chosen, ...(cast && { cast }) })!;
        const position = positionOf(game);
        const [mine, theirs] = position.turn > 0 ? [0, 1] : [1, 0];
        expect(position.board[position.kings[mine]]).toBe(6 * position.turn);
        expect(position.board[position.kings[theirs]]).toBe(-6 * position.turn);
        // Quem acabou de jogar nunca fica com o rei para ser tomado.
        expect(isAttacked(position, position.kings[theirs], position.turn)).toBe(false);
        const burnt = game.moves.at(-1)!.after.filter((event) => event.kind === "burn" && event.piece).length;
        expect(before - position.board.filter(Boolean).length - burnt).toBeLessThanOrEqual(1);
        for (const square of position.board.keys()) {
          if (Math.abs(position.marks[square]) > position.ply) expect(position.board[square]).toBe(0);
          if (Math.abs(position.board[square]) === 1) expect(square > 7 && square < 56).toBe(true);
        }
      }
      expect(elementGameFrom(JSON.parse(JSON.stringify(game.moves)), elements, scene, game.seed)!.fen).toBe(game.fen);
    }
  }, 30_000);
});

import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { CHARGES, ELEMENTS, type Element, type Elements } from "./elements";
import {
  chargesOf,
  checkedKingOf,
  createElementGame,
  elementGameFrom,
  movesOf,
  outcomeOfElements,
  playElementMove,
  positionOf,
  resultOfElements,
  rewindElements,
  terrainOf,
  type ElementGame,
} from "./game";
import { LivingMap, MAP_EVENTS } from "./map";
import { isAttacked, legalMoves, play, positionFrom, squareOf, type Position } from "./position";

const both = (element: Element): Elements => ({ white: element, black: element });
const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const quiet = (element: Element, fen = START, black: Element = element) =>
  createElementGame({ white: element, black }, null, fen);
const move = (game: ElementGame, from: string, to: string, element?: Element) => {
  const next = playElementMove(game, { from, to, ...(element && { element }) });
  expect(next, `${from}${to} em ${game.fen}`).not.toBeNull();
  return next!;
};
const board = (game: ElementGame) => game.fen.split(" ")[0];
const targets = (game: ElementGame, element: Element) =>
  movesOf(game).filter((one) => one.element === element).map(({ from, to }) => (from === to ? to : `${from}-${to}`)).sort();

/** Uma semente em que o primeiro acontecimento é este. */
const seedFor = (kind: (typeof MAP_EVENTS)[number]) =>
  Array.from({ length: 200 }, (_, seed) => seed).find((seed) => new LivingMap(seed).active(8)!.kind === kind)!;

function randomFrom(seed: number) {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

describe("o xadrez por baixo dos elementos", () => {
  it("tem os mesmos lances do chess.js quando ninguém usa poder e o tabuleiro está quieto", () => {
    const random = randomFrom(11);
    for (let round = 0; round < 4; round++) {
      const chess = new Chess();
      let position: Position = { ...positionFrom(chess.fen(), both("fire"), null), charges: [0, 0] };
      for (let ply = 0; ply < 90 && !chess.isGameOver(); ply++) {
        const known = chess.moves({ verbose: true });
        const ours = legalMoves(position);
        const text = (one: number) => `${one & 63} ${(one >> 6) & 63} ${".pnbrq"[(one >> 12) & 7]}`;
        const theirs = known.map(({ from, to, promotion }) => `${squareOf(from)} ${squareOf(to)} ${promotion ?? "."}`);
        expect(ours.map(text).sort(), chess.fen()).toEqual([...theirs].sort());
        const index = Math.floor(random() * known.length);
        chess.move(known[index].san);
        position = play(position, ours.find((one) => text(one) === theirs[index])!)!;
      }
    }
  }, 30_000);

  it("escreve os lances como o chess.js", () => {
    const chess = new Chess();
    let game = quiet("fire");
    const random = randomFrom(5);
    for (let ply = 0; ply < 150 && !chess.isGameOver(); ply++) {
      const known = chess.moves({ verbose: true });
      const { from, to, promotion } = known[Math.floor(random() * known.length)];
      const { san } = chess.move({ from, to, promotion });
      game = playElementMove(game, { from, to, ...(promotion && { promotion: promotion as "q" }) })!;
      expect(game.moves.at(-1)!.notation.replace(/[+#]/, "")).toBe(san.replace(/[+#]/, ""));
    }
  });
});

describe("poderes", () => {
  it("o fogo avisa, espera a resposta, queima quem ficou e fecha a casa por duas rodadas", () => {
    let game = quiet("fire", "4k3/8/8/3n4/8/8/P7/4K3 w - - 0 1");
    game = move(game, "d5", "d5", "fire");
    expect(terrainOf(positionOf(game)).get("d5")).toMatchObject({ kind: "warning", of: "fire", in: 1 });
    const stayed = move(game, "e8", "e7");
    expect(stayed.moves[1].after).toEqual([{ kind: "burn", square: "d5", piece: "n" }]);
    expect(board(stayed)).toBe("8/4k3/8/8/8/8/P7/4K3");
    const left = move(game, "d5", "f4");
    expect(board(left)).toContain("5n2");
    expect(terrainOf(positionOf(left)).get("d5")).toEqual({ kind: "fire" });
    let later = move(left, "a2", "a3");
    expect(movesOf(later).some(({ to, element }) => to === "d5" && !element)).toBe(false);
    later = move(move(move(later, "f4", "h5"), "a3", "a4"), "h5", "f4");
    expect(terrainOf(positionOf(later)).get("d5")).toBeUndefined();
  });

  it("o rei apaga o fogo e não pode ser alvo dele", () => {
    const game = move(quiet("fire", "8/4k3/8/8/8/8/P7/4K3 w - - 0 1"), "e6", "e6", "fire");
    const after = move(game, "e7", "e6");
    expect(after.moves[1].after).toEqual([{ kind: "fizzle", square: "e6" }]);
    expect(targets(quiet("fire", "8/8/4k3/8/8/8/P7/4K3 w - - 0 1"), "fire")).not.toContain("e6");
  });

  it("o fogo só pega nas quatro fileiras do meio", () => {
    expect(targets(quiet("fire"), "fire").every((square) => /[3-6]/.test(square))).toBe(true);
    expect(targets(quiet("fire"), "fire")).toHaveLength(32);
  });

  it("a água empurra só peças do outro lado, menos o rei, para uma casa vazia", () => {
    const game = quiet("water", "4k3/p7/8/3n4/8/8/P7/4K3 w - - 0 1");
    // O peão de a7 não pode ser empurrado para a última fileira.
    expect(targets(game, "water")).toEqual([
      "a7-a6", "a7-b6", "a7-b7",
      "d5-c4", "d5-c5", "d5-c6", "d5-d4", "d5-d6", "d5-e4", "d5-e5", "d5-e6",
    ]);
  });

  it("a pedra tapa linhas, pode salvar de um xeque e dura quatro rodadas", () => {
    let game = quiet("earth", "4k3/8/8/8/4r3/8/P7/4K3 w - - 0 1");
    game = move(game, "e2", "e2", "earth");
    expect(movesOf(game).some(({ from, to }) => from === "e4" && to === "e1")).toBe(false);
    for (const [from, to] of [["e8", "e7"], ["a2", "a3"], ["e7", "e8"], ["a3", "a4"], ["e8", "e7"], ["a4", "a5"], ["e7", "e8"]]) game = move(game, from, to);
    expect(terrainOf(positionOf(game)).get("e2")).toEqual({ kind: "rock" });
    // Quando a pedra some, a torre volta a mirar o rei. Quem joga precisa contar com isso.
    expect(movesOf(game).some(({ from, to }) => from === "a5" && to === "a6")).toBe(false);
    expect(movesOf(game).some(({ from, to }) => from === "e1" && to === "d1")).toBe(true);
  });

  it("o ar leva uma peça a até duas casas, por cima de tudo, mas nunca o rei nem um peão", () => {
    const game = quiet("air");
    expect(targets(game, "air")).toContain("c1-c3");
    expect(targets(game, "air").some((name) => /^e1|2-/.test(name))).toBe(false);
    // O que a peça já faz andando não gasta o poder.
    expect(targets(game, "air")).not.toContain("b1-c3");
    expect(board(move(game, "c1", "c3", "air"))).toContain("2B5");
  });

  it("acabam, e um lance voltado devolve o que foi gasto", () => {
    let game = quiet("earth");
    const squares = ["a4", "b4", "c4", "d4", "e4", "f4", "g4", "h4"];
    for (const square of squares.slice(0, CHARGES.earth * 2)) game = move(game, square, square, "earth");
    expect(chargesOf(game, "white")).toBe(0);
    expect(targets(game, "earth")).toEqual([]);
    expect(chargesOf(rewindElements(game, 0), "white")).toBe(CHARGES.earth);
  });

  it("dão mate quando a pedra some e o rei não tem para onde ir", () => {
    // Não é xeque ainda, mas a pedra de a7 cai no próximo lance e nada impede a torre.
    const game = quiet("earth", "k7/7p/1Q6/8/8/8/8/R3K3 b - - 0 1");
    const position = { ...positionOf(game), charges: [0, 0] as const, closed: new Int16Array(64) };
    position.closed[squareOf("a7")] = 1;
    const sealed = { ...game, positions: [position] };
    expect(checkedKingOf(sealed)).toBeNull();
    expect(resultOfElements(sealed)).toEqual({ kind: "checkmate", winner: "white" });
    position.closed[squareOf("a7")] = 9;
    expect(resultOfElements(sealed)).toEqual({ kind: "playing" });
  });
});

describe("tabuleiro vivo", () => {
  it("avisa duas rodadas antes, é espelhado e mostra os quatro acontecimentos antes de repetir", () => {
    for (let seed = 0; seed < 50; seed++) {
      const map = new LivingMap(seed);
      expect(map.coming(3)).toBeNull();
      expect(map.coming(4)).toBe(map.active(8));
      expect(map.active(7)).toBeNull();
      expect(new Set([8, 16, 24, 32].map((ply) => map.active(ply)!.kind)).size).toBe(4);
      const again = new LivingMap(seed);
      for (const ply of [40, 8]) expect(again.active(ply)).toEqual(map.active(ply));
      for (const ply of [8, 16, 24, 32]) {
        const { first, second } = map.active(ply)!;
        for (const squares of [first, second]) {
          expect(squares.every((square) => square >= 16 && square < 48)).toBe(true);
          expect(new Set(squares).size).toBe(squares.length);
          const sides = squares.map((square) => square >> 3);
          expect(sides.map((rank) => 7 - rank).sort()).toEqual([...sides].sort());
        }
      }
    }
  });

  const shuffleUntil = (kind: (typeof MAP_EVENTS)[number], ply: number, fen: string) => {
    let game = createElementGame(both("fire"), seedFor(kind), fen);
    // Os reis andam de um lado para o outro até a hora.
    const walk = [["a1", "b1"], ["a8", "b8"], ["b1", "a1"], ["b8", "a8"]];
    while (game.moves.length < ply) game = move(game, ...(walk[game.moves.length % 4] as [string, string]));
    return game;
  };

  it("a onda leva as peças do meio, menos os reis, e uma fila anda junto", () => {
    const flow = new LivingMap(seedFor("river")).active(8)!.flow;
    const game = shuffleUntil("river", 8, "k7/8/8/3nn3/3PP3/8/8/K7 w - - 0 1");
    const files = flow > 0 ? "ef" : "cd";
    expect(game.moves[7].after.flatMap((event) => ("to" in event ? event.to : [])).sort()).toEqual(
      [...files].flatMap((file) => [`${file}4`, `${file}5`]).sort(),
    );
  });

  it("o vulcão se espalha e as chamas apagam no fim", () => {
    const seed = seedFor("volcano");
    const { first, second } = new LivingMap(seed).active(8)!;
    const fires = (game: ElementGame) => [...terrainOf(positionOf(game)).values()].filter(({ kind }) => kind === "fire").length;
    const game = shuffleUntil("volcano", 16, "k7/8/8/8/8/8/8/K7 w - - 0 1");
    expect(first.length + second.length).toBe(4);
    expect(fires(rewindElements(game, 8))).toBe(2);
    expect(fires(rewindElements(game, 12))).toBe(4);
    expect(fires(game)).toBe(0);
  });

  it("joga partidas inteiras ao acaso sem sair das regras, e elas se refazem iguais", () => {
    const random = randomFrom(99);
    for (let round = 0; round < 12; round++) {
      const elements = { white: ELEMENTS[round % 4], black: ELEMENTS[(round >> 1) % 4] };
      let game = createElementGame(elements, round * 7919);
      while (!outcomeOfElements(game, "white") && game.moves.length < 120) {
        const moves = movesOf(game);
        const powers = moves.filter(({ element }) => element);
        const options = powers.length > 0 && random() < 0.15 ? powers : moves;
        game = playElementMove(game, options[Math.floor(random() * options.length)])!;
        const position = positionOf(game);
        const [mine, theirs] = position.turn > 0 ? [0, 1] : [1, 0];
        expect(Math.abs(position.board[position.kings[mine]])).toBe(6);
        // Quem acabou de jogar nunca fica com o rei para ser tomado.
        expect(isAttacked(position, position.kings[theirs], position.turn)).toBe(false);
        for (const square of position.board.keys()) {
          if (Math.abs(position.closed[square]) > position.ply) expect(position.board[square]).toBe(0);
        }
      }
      expect(elementGameFrom(JSON.parse(JSON.stringify(game.moves)), elements, game.seed)!.fen).toBe(game.fen);
    }
  });
});

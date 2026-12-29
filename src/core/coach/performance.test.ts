import { expect, it } from "vitest";
import { createGame, playNotation, positionsOf } from "../chess/game";
import { gamePerformance } from "../progress/form";
import { decisionPerformance, performance } from "./performance";

it("does not boost the estimate with forced or already decided moves", () => {
  const choice = { loss: .03, forced: false, before: 0 };
  const moves = Array(10).fill(choice);
  const forced = { ...choice, loss: 0, forced: true };
  const routine = { ...choice, loss: 0, before: -1200 };
  expect(decisionPerformance([...moves, forced, routine])).toEqual(decisionPerformance(moves));
  expect(decisionPerformance([...moves.slice(1), forced]).rating).toBeNull();
  expect(decisionPerformance([...moves, { ...routine, before: 1200, loss: .6 }]).decisions).toBe(11);
});

it("distinguishes repeated mistakes from small losses with the same average", () => {
  const move = (loss: number) => ({loss, before: 0, forced: false});
  const uneven = [...Array(8).fill(move(0)), move(.12), move(.12)];
  expect(decisionPerformance(Array(10).fill(move(.024))).rating!).toBeGreaterThan(decisionPerformance(uneven).rating!);
});

it("scores both sides from the viewer's perspective without rating a short game", () => {
  const game = playNotation(playNotation(createGame(), "e4")!, "e5")!;
  const scan = positionsOf(game).map((fen, i) => ({fen, score: [0, 200, 70][i], line: ["d2d4", "c7c5", "g1f3"].slice(i,i+1)}));
  const {rows,sides} = performance(game, "black", scan);
  expect(rows.map(r => [r.mine,r.grade])).toEqual([[false,"Blunder"],[true,"Mistake"]]);
  expect(sides[0].rating).toBeNull();
  expect(sides[1].counts.at(-1)).toBe(1);
  expect(sides[0].accuracy!).toBeGreaterThan(sides[1].accuracy!);
});

it("recognizes a queen sacrifice and handles a black start", () => {
  const game = playNotation(createGame("5r1k/6pp/7N/3Q4/8/8/8/6K1 w - - 0 1"), "Qg8+")!;
  const scan = positionsOf(game).map((fen,i) => ({fen,score:99998,line:["d5g8","f8g8","h6f7"].slice(i)}));
  expect(performance(game,"white",scan).rows[0].grade).toBe("Brilliant");
  const reply = playNotation(createGame(game.fen), "Rxg8")!;
  const black = positionsOf(reply).map((fen,i) => ({fen,score:-99999,line:["f8g8","h6f7"].slice(i)}));
  expect(performance(reply,"black",black).rows[0]).toMatchObject({mine:true,label:"1... Rxg8", grade:"Best"});
});

it("only estimates after ten moves and rewards smaller losses", () => {
  expect(gamePerformance({moves:9,loss:0})).toBeNull();
  expect(gamePerformance({moves:10,loss:.02})!).toBeGreaterThan(gamePerformance({moves:10,loss:.05})!);
});

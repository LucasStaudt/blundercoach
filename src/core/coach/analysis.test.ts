import { expect, it } from "vitest";
import { findSlips } from "./analysis";

it("ordena os erros de quem se avalia, do pior para o menos ruim", () => {
  const scores = [0, -200, -200, -900, 0, -500];
  expect(findSlips(scores, true).map(({ ply }) => ply)).toEqual([4, 2, 0]);
  expect(findSlips(scores.map((score) => -score), false).map(({ ply }) => ply)).toEqual([3]);
});

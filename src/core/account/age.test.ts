import { expect, it } from "vitest";
import { isOldEnough } from "./age";

it("só aceita quem com certeza já fez 18 anos", () => {
  const today = new Date(2026, 11, 25);
  expect(isOldEnough(2008, 11, today)).toBe(true);
  expect(isOldEnough(2008, 12, today)).toBe(false);
  expect(isOldEnough(2009, 1, today)).toBe(false);
  expect(isOldEnough(1990, 6, today)).toBe(true);
});

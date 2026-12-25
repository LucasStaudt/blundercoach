import { expect, it } from "vitest";
import { isOldEnough } from "./age";

it("só aceita quem com certeza já fez 16 anos", () => {
  const today = new Date(2026, 11, 25);
  expect(isOldEnough(2010, 11, today)).toBe(true);
  expect(isOldEnough(2010, 12, today)).toBe(false);
  expect(isOldEnough(2011, 1, today)).toBe(false);
  expect(isOldEnough(1990, 6, today)).toBe(true);
});

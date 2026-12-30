import { describe, expect, it } from "vitest";

import { containsInTitle, containsInTitleOrContents } from "../apps/block/libs";
import { KeywordType } from "../apps/storage/enums";

describe("literal banned word matching", () => {
  it.each([
    ["?", "質問？"],
    ["質問？", "質問?"],
    ["ガイド", "ｶﾞｲﾄﾞ"],
    ["café", "cafe\u0301"],
  ])("matches equivalent forms of %s in titles and snippets", (word, text) => {
    expect(containsInTitle(KeywordType.STRING, word, text)).toBe(true);
    expect(containsInTitleOrContents(KeywordType.STRING, word, text, "")).toBe(
      true,
    );
    expect(containsInTitleOrContents(KeywordType.STRING, word, "", text)).toBe(
      true,
    );
  });

  it("does not expand ellipses or circled numbers into unrelated literal matches", () => {
    expect(containsInTitle(KeywordType.STRING, ".", "…")).toBe(false);
    expect(containsInTitle(KeywordType.STRING, "1", "①")).toBe(false);
  });

  it("keeps literal matching case-sensitive", () => {
    expect(containsInTitle(KeywordType.STRING, "A", "ａ")).toBe(false);
  });

  it("keeps both regular expressions and their input unchanged", () => {
    expect(containsInTitle(KeywordType.REGEXP, "？", "質問？")).toBe(true);
    expect(
      containsInTitleOrContents(KeywordType.REGEXP, "\\?", "質問？", "質問？"),
    ).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import html from "../index.html?raw";
import { LOCALES, pickLocale, TEXT, TITLE_FIELDS } from "./i18n.ts";
import { LAYOUTS, PAPERS } from "./staff-paper.ts";

describe("画面の言語の選び方", () => {
  it.each([
    [["ja"], "ja"],
    [["ja-JP", "en-US"], "ja"],
    [["en-US", "ja"], "en"],
    [["fr-FR", "ja"], "ja"],
    [["fr-FR", "de"], "en"],
    [["zh-CN"], "en"],
    [[], "en"],
    [["JA-jp"], "ja"],
  ])("言語設定が %j のとき、%s の画面になること", (languages, expected) => {
    expect(pickLocale(languages)).toBe(expected);
  });
});

describe("画面の文言", () => {
  it("index.html の data-i18n が、日本語の文言と同じ文字で書かれていること", () => {
    const found = [...html.matchAll(/data-i18n="(\w+)"[^>]*>([^<]*)</g)];
    expect(found.length).toBe(Object.keys(TEXT).length);
    for (const [, key, written] of found) {
      expect(written?.trim(), key).toBe(TEXT[key as keyof typeof TEXT].ja);
    }
  });

  it("どの言語にも、空でない文言が全部そろっていること", () => {
    const labels = [
      ...Object.values(TEXT),
      ...PAPERS.map((paper) => paper.label),
      ...LAYOUTS.map((layout) => layout.label),
      ...TITLE_FIELDS.map((field) => field.label),
    ];
    for (const label of labels) {
      for (const locale of LOCALES) expect(label[locale].trim()).not.toBe("");
    }
  });

  it("英語の文言に、日本語の文字が混ざっていないこと", () => {
    const labels = [
      ...Object.values(TEXT),
      ...PAPERS.map((paper) => paper.label),
      ...LAYOUTS.map((layout) => layout.label),
      ...TITLE_FIELDS.map((field) => field.label),
    ];
    for (const label of labels) expect(label.en).not.toMatch(/[　-鿿＀-￯]/);
  });

  it("画面に出る選択肢の名前が、言語ごとに重ならないこと", () => {
    for (const locale of LOCALES) {
      const names = [...PAPERS, ...LAYOUTS, ...TITLE_FIELDS].map((item) => item.label[locale]);
      expect(new Set(names).size).toBe(names.length);
    }
  });
});

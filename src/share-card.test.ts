/**
 * リンクを貼ったときのカード（OGP）・canonical・sitemap を見張る。
 *
 * 消えても画面は何も変わらず、X や Slack に貼ったときのカードが出なくなるだけで気づけない。
 * カード画像は共有先が 1200×630 の PNG か JPEG を求めるので、大きさも測る。
 */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import indexHtml from "../index.html?raw";
import robots from "../public/robots.txt?raw";
import sitemap from "../public/sitemap.xml?raw";

const SITE = "https://staffpaper.koeda.me/";

function meta(key: "property" | "name", name: string): string | undefined {
  const tag = new RegExp(`<meta\\s+${key}="${name}"\\s+content="([^"]*)"`).exec(indexHtml);
  return tag?.[1];
}

describe("共有したときのカード", () => {
  it("トップを開くとき、og:title・og:description・og:image・og:url・og:type・twitter:card がすべてあること", () => {
    for (const name of ["og:title", "og:description", "og:image", "og:url", "og:type"]) {
      expect(meta("property", name), `${name} が無い`).toBeTruthy();
    }
    expect(meta("name", "twitter:card")).toBe("summary_large_image");
  });

  it("og:image を読むとき、https の絶対 URL で、配る PNG（1200×630）を指すこと", () => {
    expect(meta("property", "og:image")).toBe(`${SITE}ogp.png`);
    const png = readFileSync(new URL("../public/ogp.png", import.meta.url));
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
  });

  it("canonical を読むとき、自分の URL を指し、og:url と同じであること", () => {
    const canonical = /<link\s+rel="canonical"\s+href="([^"]*)"/.exec(indexHtml)?.[1];
    expect(canonical).toBe(SITE);
    expect(meta("property", "og:url")).toBe(SITE);
  });
});

describe("sitemap", () => {
  it("sitemap.xml を読むとき、自分のトップだけを <loc> に並べていること", () => {
    expect([...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1])).toEqual([SITE]);
  });

  it("robots.txt を読むとき、Sitemap: の行が sitemap.xml の絶対 URL を指すこと", () => {
    expect(robots).toMatch(/^Sitemap:\s*https:\/\/staffpaper\.koeda\.me\/sitemap\.xml$/m);
  });
});

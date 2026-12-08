/**
 * 検索結果に出るファビコンを見張る。
 *
 * Google 検索は SVG のアイコンを読まない（BMP・GIF・ICO・PNG・JPEG・PPM・TIFF だけ）。
 * SVG だけを指していると、ブラウザのタブには出ても検索結果には出ない。
 * link を読まない取得元は /favicon.ico を見に行くので、それも置く。
 */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import indexHtml from "../index.html?raw";
import robots from "../public/robots.txt?raw";

const file = (name: string) => readFileSync(new URL(`../public/${name}`, import.meta.url));

function pngSize(buf: Buffer): [number, number] {
  expect(buf.subarray(1, 4).toString("latin1")).toBe("PNG");
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
}

describe("ファビコン", () => {
  it("トップを開くとき、head の rel=icon が SVG と 192×192 の PNG、apple-touch-icon が PNG を指すこと", () => {
    expect(indexHtml).toContain('<link rel="icon" href="/favicon.svg" type="image/svg+xml" />');
    expect(indexHtml).toContain(
      '<link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192" />',
    );
    expect(indexHtml).toContain('<link rel="apple-touch-icon" href="/apple-touch-icon.png" />');
  });

  it("PNG のアイコンを読むとき、指した大きさの正方形であること（Google は 48×48 以上を求める）", () => {
    expect(pngSize(file("icon-192.png"))).toEqual([192, 192]);
    expect(pngSize(file("apple-touch-icon.png"))).toEqual([180, 180]);
  });

  it("favicon.ico を読むとき、16・32・48 の 3 つの絵が入っていること", () => {
    const ico = file("favicon.ico");
    expect(ico.readUInt16LE(0)).toBe(0); // reserved
    expect(ico.readUInt16LE(2)).toBe(1); // type: icon
    const count = ico.readUInt16LE(4);
    const sizes = Array.from({ length: count }, (_, i) => ico.readUInt8(6 + i * 16)).sort(
      (a, b) => a - b,
    );
    expect(sizes).toEqual([16, 32, 48]);
  });

  it("robots.txt を読むとき、アイコンの URL を禁じていないこと", () => {
    expect(robots).not.toMatch(/^Disallow:/m);
  });
});

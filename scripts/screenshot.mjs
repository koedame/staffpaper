// 画面の見た目を実ブラウザで撮る。各画面を PC とスマホの大きさ・明暗・選択を変えて撮る。
// 削除したデザインファイルの絵は docs/design-export/ に残してある（記録なので更新しない）。
//   pnpm build && pnpm screenshot   # screenshots/ に PNG が出る
//
// 見た目・レイアウト・実寸はユニットテストでは測れないので、変更したらここで撮って目で見る。
//
// 本番と同じ dist/_headers（CSP など）を付けて配り、各画面で PDF のダウンロードまで押す。
// CSP の違反・コンソールのエラー・ダウンロードの失敗が 1 つでもあれば exit 1 で終わる。

import { mkdir, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const DIST = fileURLToPath(new URL("../dist/", import.meta.url));
const OUT = fileURLToPath(new URL("../screenshots/", import.meta.url));
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
};

const PC = { width: 1280, height: 800 };
const MOBILE = { width: 390, height: 934 };
// README のヒーロー画像。GitHub で映える横長（16:9）で撮り、docs/images/ に写す。
// README.md は英語の画面（readme-hero-en-*）、README.ja.md は日本語の画面（readme-hero-ja-*）
const HERO = { width: 1280, height: 720 };
// リンクを貼ったときのカード画像（OGP）。X・Slack などが 1200×630 で切り出す大きさ。
// 倍率 1 で撮って public/ogp.png に置く（配るときは dist/ogp.png になる）
const OGP = { width: 1200, height: 630 };

/** dist/_headers の `/*` の節（全レスポンスに付けるヘッダ）を [名前, 値] の並びにする */
async function rootHeaders() {
  const lines = (await readFile(join(DIST, "_headers"), "utf8")).split("\n");
  const start = lines.indexOf("/*");
  if (start < 0) throw new Error("dist/_headers に /* の節が無い");
  const headers = [];
  for (const line of lines.slice(start + 1)) {
    if (!/^\s+\S/.test(line)) break;
    const at = line.indexOf(":");
    headers.push([line.slice(0, at).trim(), line.slice(at + 1).trim()]);
  }
  return headers;
}

// 画面の言語はブラウザの言語設定（navigator.languages）で決まるので、撮るときも設定を変えて開く。
// 選択肢と PDF のボタンは、画面に出ている名前で押す
const LABELS = {
  "ja-JP": {
    a4: "A4",
    a3: "A3（A4 見開き）",
    staves: (n) => `${n} 段`,
    grand: "大譜表 6 組",
    none: "なし",
    title: "あり",
    download: "PDF をダウンロード",
  },
  "en-US": {
    a4: "A4",
    a3: "A3 (A4 spread)",
    staves: (n) => `${n} staves`,
    grand: "Grand staff, 6 systems",
    none: "None",
    title: "With title",
    download: "Download PDF",
  },
};

/** 同じ構図の画面を、日本語（ja）と英語（en）の両方で撮る */
function both(name, viewport, colorScheme, paper, layout, titleField) {
  return [
    ["ja", "ja-JP"],
    ["en", "en-US"],
  ].map(([code, locale]) => {
    const labels = LABELS[locale];
    const layoutLabel = layout === "grand" ? labels.grand : labels.staves(layout);
    return {
      name: name.replaceAll("%", code),
      locale,
      viewport,
      colorScheme,
      choose: [labels[paper], layoutLabel, titleField ? labels.title : labels.none],
      download: labels.download,
    };
  });
}

const SCREENS = [
  ...both("pc-%-a4-12staves-title", PC, "light", "a4", 12, true),
  ...both("pc-%-a3-grand-staff", PC, "light", "a3", "grand", false),
  ...both("mobile-%-a4-12staves-title", MOBILE, "light", "a4", 12, true),
  ...both("mobile-%-a3-16staves-title", MOBILE, "light", "a3", 16, true),
  ...both("mobile-dark-%-a4-8staves", MOBILE, "dark", "a4", 8, false),
  ...both("readme-hero-%-light", HERO, "light", "a4", 12, true),
  ...both("readme-hero-%-dark", HERO, "dark", "a4", 12, true),
  // カード画像は日本語の画面だけ。index.html の og:description も日本語なので合わせる
  {
    ...both("ogp", OGP, "light", "a4", 12, true)[0],
    scale: 1,
    out: fileURLToPath(new URL("../public/ogp.png", import.meta.url)),
  },
];

const HEADERS = await rootHeaders();

const server = createServer(async (request, response) => {
  const path = (request.url ?? "/").split("?")[0];
  const file = join(DIST, path === "/" ? "index.html" : path);
  if (!file.startsWith(DIST)) return void response.writeHead(403).end("forbidden");
  try {
    const body = await readFile(file);
    response.writeHead(200, [
      ...HEADERS,
      ["content-type", TYPES[extname(file)] ?? "application/octet-stream"],
    ]);
    response.end(body);
  } catch {
    response.writeHead(404).end("not found");
  }
});

await mkdir(OUT, { recursive: true });
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const browser = await chromium.launch();
const problems = [];

for (const screen of SCREENS) {
  const page = await browser.newPage({
    viewport: screen.viewport,
    colorScheme: screen.colorScheme,
    locale: screen.locale,
    deviceScaleFactor: screen.scale ?? 2,
    acceptDownloads: true,
  });
  // CSP の違反は、読み込みを止められたものも実行時に弾かれたものも、このイベントで拾える
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (event) => {
      console.error(`CSP 違反: ${event.violatedDirective} ${event.blockedURI}`);
    });
  });
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      problems.push(`${screen.name}: ${message.text()}`);
    }
  });
  page.on("pageerror", (error) => problems.push(`${screen.name}: ${error.message}`));
  await page.goto(`http://127.0.0.1:${port}/`);
  // 英語の画面に日本語が 1 文字でも残っていれば、訳し漏れ
  const lang = await page.evaluate(() => document.documentElement.lang);
  const text = await page.evaluate(() => `${document.title}\n${document.body.textContent}`);
  if (lang !== screen.locale.slice(0, 2)) {
    problems.push(`${screen.name}: html の lang が ${lang} になっている`);
  }
  if (screen.locale === "en-US" && /[぀-ヿ㐀-鿿]/.test(text)) {
    problems.push(`${screen.name}: 英語の画面に日本語が残っている`);
  }
  for (const label of screen.choose) {
    await page.getByRole("radio", { name: label, exact: true }).check({ force: true });
  }
  await page.screenshot({ path: screen.out ?? join(OUT, `${screen.name}.png`) });
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: screen.download }).click(),
  ]);
  const pdf = await readFile(await download.path());
  if (pdf.subarray(0, 5).toString() !== "%PDF-") {
    problems.push(`${screen.name}: ${download.suggestedFilename()} が PDF になっていない`);
  }
  console.log(`${screen.name}.png  ${download.suggestedFilename()} (${pdf.length} bytes)`);
  await page.close();
}

await browser.close();
server.close();

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}

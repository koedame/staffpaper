// 画面の言語。日本語と英語だけを持ち、ブラウザの言語設定で出し分ける。
// 外部のライブラリも通信も使わない（CSP と「どこにも送らない」を保つため）。

export type Locale = "ja" | "en";

export const LOCALES: readonly Locale[] = ["ja", "en"];

/** 言語ごとに持つ文字列 */
export type Localized = Record<Locale, string>;

/**
 * 言語設定（navigator.languages と同じく、好みの順の並び）から画面の言語を決める。
 * 並びの中で最初に出てくる日本語か英語に合わせ、どちらも無ければ英語にする。
 */
export function pickLocale(languages: readonly string[]): Locale {
  for (const language of languages) {
    const primary = language.toLowerCase().split("-")[0];
    if (primary === "ja") return "ja";
    if (primary === "en") return "en";
  }
  return "en";
}

/** index.html の data-i18n に書く名前ごとの文言。日本語は index.html に書いてある文言と同じ */
export const TEXT = {
  documentTitle: {
    ja: "staffpaper — 五線紙を PDF で作る",
    en: "staffpaper — Make printable staff paper as a PDF",
  },
  tagline: { ja: "印刷用の五線紙を PDF で作る", en: "Printable staff paper, as a PDF" },
  paper: { ja: "用紙", en: "Paper" },
  layout: { ja: "段組み", en: "Layout" },
  titleField: { ja: "タイトル欄", en: "Title field" },
  download: { ja: "PDF をダウンロード", en: "Download PDF" },
  downloadNote: {
    ja: "ブラウザの中で作ります。サーバには何も送りません",
    en: "Made in your browser. Nothing is sent to a server",
  },
} as const satisfies Record<string, Localized>;

export type TextKey = keyof typeof TEXT;

/** タイトル欄の選択肢。値は「欄を取るか」なので、画面の外には持ち出さない */
export const TITLE_FIELDS = [
  { value: "none", label: { ja: "なし", en: "None" } },
  { value: "title", label: { ja: "あり", en: "With title" } },
] as const satisfies readonly { value: string; label: Localized }[];

/** 組み合わせの説明で、項目をつなぐ記号 */
export const SUMMARY_SEPARATOR: Localized = { ja: "・", en: " · " };

/** 組み合わせの説明に足す、タイトル欄の言い方 */
export const SUMMARY_TITLE_FIELD: Localized = { ja: "タイトル欄あり", en: "with title field" };

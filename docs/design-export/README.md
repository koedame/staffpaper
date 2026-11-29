# 画面デザインの書き出し（記録）

`ui.pen`（pen.dev のデザインファイル）を削除した時点の絵を PNG で残したものです。
**この PNG は更新しません。** 以後の正は実装（`index.html`・`src/`）と、色・角丸のトークン（`src/style.css` の `:root`）です。
撮り直した現在の画面は `pnpm build && pnpm screenshot` で `screenshots/` に出ます。

| ファイル                       | 中身                                                                   |
| ------------------------------ | ---------------------------------------------------------------------- |
| `pc-a4-12staves-title.png`     | PC・A4・12 段・タイトル欄あり                                          |
| `pc-a3-grand-staff.png`        | PC・A3 見開き・大譜表 6 組                                             |
| `mobile-a4-12staves-title.png` | スマホ・A4・12 段・タイトル欄あり                                      |
| `mobile-a3-16staves-title.png` | スマホ・A3 見開き・16 段・タイトル欄あり                               |
| `mobile-dark-a4-8staves.png`   | スマホ・ダーク・A4・8 段                                               |
| `parts.png`                    | 部品の一覧（ロゴ・選択肢・ボタン・選択の状態・フォーカス）             |
| `parts/*.png`                  | 部品を 1 つずつ書き出したもの                                          |
| `parts/logo.svg`               | ロゴ（ヘッダーに置く五線のマーク）のベクター。実装は `public/logo.svg` |

PNG は 2 倍の解像度（PC は 2560×1600、スマホは 780×1868）。

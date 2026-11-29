English · [日本語](README.ja.md)

<div align="center">

# staffpaper

**Printable staff paper, made into a PDF right in your browser.**

### [Open staffpaper →](https://staffpaper.koeda.me)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/hero-dark.png">
  <img alt="The page with A4, 12 staves and a title field chosen: paper and layout on the left, a preview of the finished sheet on the right" src="docs/images/hero-light.png">
</picture>

[![check](https://github.com/koedame/staffpaper/actions/workflows/check.yml/badge.svg)](https://github.com/koedame/staffpaper/actions/workflows/check.yml)
![Paper: A4 · A3](https://img.shields.io/badge/paper-A4%20%C2%B7%20A3-1f2937)
![Layouts: 7](https://img.shields.io/badge/layouts-7-1f2937)
![License: MIT](https://img.shields.io/badge/license-MIT-1f2937)

[Highlights](#highlights) · [Use it](#use-it) · [Privacy](#privacy) · [Contributing](#contributing) · [License](#license)

</div>

When you want to write down a tune by hand, print staff paper with the number of staves you like, on the spot.
Choose the paper and the layout. No app to install, no account.
You see the finished sheet first, then get a PDF ready to print.

> [!NOTE]
> The interface is in Japanese for now. The three choices are paper (用紙), layout (段組み) and title field (タイトル欄), and the button is **PDF をダウンロード** (Download PDF).

## Highlights

- **Two paper sizes.** A4, or A3 as an A4 spread (the same layout on the left and right pages).
- **Seven layouts.** 6, 8, 10, 12, 14 or 16 staves, or 6 grand staff systems.
- **An optional title field.** A 20 mm band below the top margin, with one line across the middle.
- **What you see is the PDF.** The preview is drawn from the same layout as the PDF, so the shape on screen is what you print.
- **Nothing leaves your browser.** The PDF is made in the browser. Your choices and the PDF are neither sent nor stored.

## Use it

1. Open [staffpaper.koeda.me](https://staffpaper.koeda.me).
2. Choose the paper (用紙), the layout (段組み) and the title field (タイトル欄: なし = none, あり = with). The preview on the right follows.
3. Press **PDF をダウンロード** (Download PDF) and print it.

## Privacy

- What the page handles: only the choices of paper and layout. No cookies, no `localStorage`, no analytics or ad tags.
- What reaches the hosting provider: the access log of opening the page (IP address and the like). Scripts the provider would inject into the HTML are blocked by this page's Content Security Policy.
- Run by koedame (an individual). Questions go to GitHub Issues, vulnerabilities to [SECURITY.md](SECURITY.md).
- The `Content-Signal` in robots.txt is a statement to crawlers of the site's pages, not a condition of the license. The MIT license is unchanged, and the code can be used on its terms for any purpose, training included.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) (in Japanese) for running it locally and how the code is laid out.

## License

MIT ([LICENSE](LICENSE)), without warranty. The icon on the page comes from Lucide; its copyright notice and license text are in [third-party-licenses.txt](public/third-party-licenses.txt).

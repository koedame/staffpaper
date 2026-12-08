"""public/favicon.svg と同じ絵から、検索結果と古い取得元向けのアイコンを書き出す。

  python3 scripts/make-icons.py

出力（public/）: icon-192.png, apple-touch-icon.png (180), favicon.ico (16/32/48)
SVG（32x32 の角丸の四角と 5 本の線）を変えたら、ここの数値も合わせて回し直す。
Google 検索は SVG を読まないので、PNG と ICO を別に置く。Pillow が要る。
"""

from pathlib import Path

from PIL import Image, ImageDraw

PUBLIC = Path(__file__).resolve().parent.parent / "public"
SS = 16  # 縮小前の倍率（縁をなめらかにする）


def draw(size: int) -> Image.Image:
    k = size * SS / 32  # SVG の 1 単位が何 px か
    img = Image.new("RGBA", (size * SS, size * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, size * SS - 1, size * SS - 1), radius=6 * k, fill="#1f2937")
    for y in (9, 12.5, 16, 19.5, 23):
        d.rectangle((5 * k, (y - 0.75) * k, 27 * k, (y + 0.75) * k), fill="#ffffff")
    return img.resize((size, size), Image.LANCZOS)


draw(192).save(PUBLIC / "icon-192.png", optimize=True)
draw(180).save(PUBLIC / "apple-touch-icon.png", optimize=True)
draw(48).save(PUBLIC / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)], append_images=[draw(16), draw(32)])

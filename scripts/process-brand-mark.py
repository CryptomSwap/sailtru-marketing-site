"""Bake Gemini mark + wordmark into public brand assets."""
from __future__ import annotations

import base64
import io
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = Path(r"C:\Users\User\.cursor\projects\c-Users-User-SailTrueSite\assets")
MARK_SRC = ASSETS / "Gemini_Generated_Image_60y93160y93160y9-5c749088-639f-4c48-9b92-d8a5afc18da8.png"
WORD_SRC = ASSETS / "Gemini_Generated_Image_j7xztaj7xztaj7xz-fc757189-8e8d-412e-ba79-637c00a7992d.png"
OUT = ROOT / "public" / "images"


def key_out_dark(im: Image.Image, threshold: int = 36) -> Image.Image:
    im = im.convert("RGBA")
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 8:
                continue
            if r <= threshold and g <= threshold and b <= threshold:
                px[x, y] = (0, 0, 0, 0)
    return im


def trim(im: Image.Image, alpha: int = 16) -> Image.Image:
    im = im.convert("RGBA")
    px = im.load()
    w, h = im.size
    rows = [y for y in range(h) if any(px[x, y][3] > alpha for x in range(w))]
    cols = [x for x in range(w) if any(px[x, y][3] > alpha for y in range(h))]
    if not rows or not cols:
        raise SystemExit("No opaque pixels after background removal")
    return im.crop((min(cols), min(rows), max(cols) + 1, max(rows) + 1))


def square_pad(im: Image.Image, pad_ratio: float = 0.06) -> Image.Image:
    trimmed = trim(im)
    max_dim = max(trimmed.size)
    pad = max(2, int(max_dim * pad_ratio))
    size = max_dim + pad * 2
    square = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ox = (size - trimmed.width) // 2
    oy = (size - trimmed.height) // 2
    square.paste(trimmed, (ox, oy), trimmed)
    return square


def write_svg_embed(png: Image.Image, path: Path) -> None:
    buf = io.BytesIO()
    png.save(buf, format="PNG", optimize=True)
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    w, h = png.size
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
        f'width="{w}" height="{h}" viewBox="0 0 {w} {h}">\n'
        f'  <image width="{w}" height="{h}" href="data:image/png;base64,{b64}"/>\n'
        f"</svg>\n"
    )
    path.write_text(svg, encoding="utf-8")


def compose_lockup(mark: Image.Image, word: Image.Image, bar_h: int = 220, gap: float = 0.14) -> Image.Image:
    """Mark left, wordmark right, shared vertical center."""
    mark_scaled = mark.resize(
        (int(mark.width * (bar_h / mark.height)), bar_h),
        Image.Resampling.LANCZOS,
    )
    word_h = int(bar_h * 0.46)
    word_scaled = word.resize(
        (int(word.width * (word_h / word.height)), word_h),
        Image.Resampling.LANCZOS,
    )
    gap_px = max(10, int(bar_h * gap))
    canvas_w = mark_scaled.width + gap_px + word_scaled.width
    canvas_h = bar_h
    out = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    my = (canvas_h - mark_scaled.height) // 2
    wy = (canvas_h - word_scaled.height) // 2
    out.paste(mark_scaled, (0, my), mark_scaled)
    out.paste(word_scaled, (mark_scaled.width + gap_px, wy), word_scaled)
    return out


def favicon_inset(mark: Image.Image, size: int, pad_ratio: float = 0.05) -> Image.Image:
    """Fit boat in the square with a small inset so the tab glyph isn't edge-to-edge."""
    trimmed = trim(mark)
    inner = max(1, int(size * (1 - 2 * pad_ratio)))
    scale = min(inner / trimmed.width, inner / trimmed.height)
    nw = max(1, int(round(trimmed.width * scale)))
    nh = max(1, int(round(trimmed.height * scale)))
    scaled = trimmed.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.paste(scaled, ((size - nw) // 2, (size - nh) // 2), scaled)
    return canvas


def main() -> None:
    for path in (MARK_SRC, WORD_SRC):
        if not path.is_file():
            print(f"Missing source: {path}", file=sys.stderr)
            sys.exit(1)
    OUT.mkdir(parents=True, exist_ok=True)

    mark_trim = trim(key_out_dark(Image.open(MARK_SRC)))
    word_trim = trim(key_out_dark(Image.open(WORD_SRC)))

    mark_square = square_pad(mark_trim, pad_ratio=0.05)
    mark_tight_square = square_pad(mark_trim, pad_ratio=0.01)

    mark512 = mark_square.resize((512, 512), Image.Resampling.LANCZOS)
    mark512.save(OUT / "sailtrue-mark.png", optimize=True)
    mark_tight512 = mark_tight_square.resize((512, 512), Image.Resampling.LANCZOS)

    logo1024 = mark_square.resize((1024, 1024), Image.Resampling.LANCZOS)
    logo1024.save(OUT / "sailtrue-logo.png", optimize=True)

    word_trim.save(OUT / "sailtru-wordmark-text.png", optimize=True)

    ink_rgb = (14, 21, 36)
    word_ink = Image.new("RGBA", word_trim.size, (0, 0, 0, 0))
    wpx = word_trim.load()
    ipx = word_ink.load()
    for y in range(word_trim.height):
        for x in range(word_trim.width):
            _r, _g, _b, a = wpx[x, y]
            if a:
                ipx[x, y] = (*ink_rgb, a)
    word_ink.save(OUT / "sailtru-wordmark-text-ink.png", optimize=True)

    lockup = compose_lockup(mark_trim, word_trim, bar_h=240)
    lockup.save(OUT / "sailtru-lockup.png", optimize=True)
    lockup.save(OUT / "sailtru-logo-lockup.png", optimize=True)
    lockup.save(OUT / "sailtru-logo-lockup-transparent.png", optimize=True)
    lockup.save(OUT / "sailtrue-wordmark.png", optimize=True)

    write_svg_embed(mark_tight512, OUT / "sailtrue-mark.svg")

    fav512 = favicon_inset(mark_trim, 512)
    fav512.save(OUT / "sailtrue-mark-favicon.png", optimize=True)

    app_dir = ROOT / "src" / "app"
    app_dir.mkdir(parents=True, exist_ok=True)
    fav512.save(app_dir / "icon.png", optimize=True)
    favicon_inset(mark_trim, 180).save(app_dir / "apple-icon.png", optimize=True)
    ico = favicon_inset(mark_trim, 48)
    ico.save(app_dir / "favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])
    ico.save(ROOT / "public" / "favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])

    print("Wrote brand assets to", OUT)


if __name__ == "__main__":
    main()
"""One-off: bake Gemini mark into public brand assets."""
from __future__ import annotations

import base64
import io
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = Path(
    r"C:\Users\User\.cursor\projects\c-Users-User-SailTrueSite\assets"
    r"\Gemini_Generated_Image_60y93160y93160y9-5c749088-639f-4c48-9b92-d8a5afc18da8.png"
)
OUT = ROOT / "public" / "images"


def key_out_black(im: Image.Image, threshold: int = 32) -> Image.Image:
    im = im.convert("RGBA")
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if r <= threshold and g <= threshold and b <= threshold:
                px[x, y] = (0, 0, 0, 0)
    return im


def square_pad(im: Image.Image, pad_ratio: float = 0.06) -> Image.Image:
    bbox = im.getbbox()
    if not bbox:
        raise SystemExit("No opaque pixels after background removal")
    trimmed = im.crop(bbox)
    max_dim = max(trimmed.size)
    pad = max(4, int(max_dim * pad_ratio))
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


def lockup_canvas(square: Image.Image, canvas_w: int = 757, canvas_h: int = 183) -> Image.Image:
    """Wide transparent plate with mark scaled to fit height (legacy lockup dimensions)."""
    out = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    scale = (canvas_h * 0.92) / square.height
    nw, nh = int(square.width * scale), int(square.height * scale)
    scaled = square.resize((nw, nh), Image.Resampling.LANCZOS)
    out.paste(scaled, (0, (canvas_h - nh) // 2), scaled)
    return out


def main() -> None:
    if not SRC.is_file():
        print(f"Missing source: {SRC}", file=sys.stderr)
        sys.exit(1)
    OUT.mkdir(parents=True, exist_ok=True)

    keyed = key_out_black(Image.open(SRC))
    square = square_pad(keyed)

    mark512 = square.resize((512, 512), Image.Resampling.LANCZOS)
    mark512.save(OUT / "sailtrue-mark.png", optimize=True)

    logo1024 = square.resize((1024, 1024), Image.Resampling.LANCZOS)
    logo1024.save(OUT / "sailtrue-logo.png", optimize=True)
    logo1024.save(OUT / "sailtrue-wordmark.png", optimize=True)

    lockup = lockup_canvas(square)
    for name in (
        "sailtru-lockup.png",
        "sailtru-logo-lockup.png",
        "sailtru-logo-lockup-transparent.png",
    ):
        lockup.save(OUT / name, optimize=True)

    write_svg_embed(mark512, OUT / "sailtrue-mark.svg")

    # Next.js optional static icon (32) for crawlers that probe /favicon.ico via file route
    fav32 = mark512.resize((32, 32), Image.Resampling.LANCZOS)
    app_dir = ROOT / "src" / "app"
    app_dir.mkdir(parents=True, exist_ok=True)
    fav32.save(app_dir / "icon.png", optimize=True)

    print("Wrote brand assets to", OUT)


if __name__ == "__main__":
    main()
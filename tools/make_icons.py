"""Generate the WebGif extension icons (run with Python + Pillow)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ICONS = ROOT / "icons"
ICONS.mkdir(exist_ok=True)

S = 1024  # supersampled canvas


def lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def make_master():
    # Diagonal gradient: indigo -> violet -> pink
    top = (79, 70, 229)
    mid = (139, 92, 246)
    end = (219, 39, 119)
    bg = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    px = bg.load()
    for y in range(S):
        for x in range(S):
            t = (x * 0.45 + y * 0.55) / S
            if t < 0.55:
                c = lerp(top, mid, t / 0.55)
            else:
                c = lerp(mid, end, (t - 0.55) / 0.45)
            px[x, y] = (*c, 255)

    # Soft glossy highlight in the top-right corner
    glow = Image.new("L", (S, S), 0)
    gd = ImageDraw.Draw(glow)
    gd.ellipse((520, -340, 1280, 420), fill=95)
    glow = glow.filter(ImageFilter.GaussianBlur(110))
    white = Image.new("RGBA", (S, S), (255, 255, 255, 255))
    bg = Image.composite(white, bg, glow.point(lambda v: v // 3))

    mask = Image.new("L", (S, S), 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle((48, 48, S - 48, S - 48), radius=232, fill=255)
    bg.putalpha(mask)

    # Drop shadow under the page card
    shadow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.rounded_rectangle((236, 236, 788, 852), radius=86, fill=(20, 12, 70, 110))
    shadow = shadow.filter(ImageFilter.GaussianBlur(34))
    bg = Image.alpha_composite(bg, shadow)

    d = ImageDraw.Draw(bg)
    # Page card
    card = (224, 190, 800, 838)
    d.rounded_rectangle(card, radius=78, fill=(255, 255, 255, 250))

    # Browser chrome dots + divider
    for i, color in enumerate([(248, 113, 113), (251, 191, 36), (52, 211, 153)]):
        cx = 306 + i * 68
        d.ellipse((cx - 22, 268 - 22, cx + 22, 268 + 22), fill=color)
    d.rounded_rectangle((224, 326, 800, 340), radius=7, fill=(229, 231, 245, 255))

    # Scroll arrow (shaft + chevron)
    arrow = (91, 91, 247, 255)
    w = 64
    d.rounded_rectangle((480, 418, 544, 716), radius=32, fill=arrow)
    # Chevron via thick lines with round caps (drawn as circles + polygon)
    left = [(378, 604), (512, 738)]
    right = [(512, 738), (646, 604)]
    for (x1, y1), (x2, y2) in (left, right):
        d.line((x1, y1, x2, y2), fill=arrow, width=w)
        r = w // 2
        for cx, cy in ((x1, y1), (x2, y2)):
            d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=arrow)
    return bg


def main():
    master = make_master()
    for size in (128, 48, 32, 16):
        icon = master.resize((size, size), Image.LANCZOS)
        icon.save(ICONS / f"icon{size}.png", optimize=True)
        print("wrote", ICONS / f"icon{size}.png")


if __name__ == "__main__":
    main()

"""Compose 1280x800 Microsoft Edge Add-ons store screenshots from the popup captures."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "docs" / "screenshots"
OUT = ROOT / "docs" / "edge"
OUT.mkdir(parents=True, exist_ok=True)

W, H = 1280, 800


def gradient(top, bottom, glow_a, glow_b):
    bg = Image.new("RGB", (W, H))
    px = bg.load()
    for y in range(H):
        for x in range(W):
            t = (x * 0.35 + y * 0.65) / (W + H)
            px[x, y] = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
    bg = bg.convert("RGBA")
    for color, box, blur in (
        (glow_a, (-260, -320, 520, 420), 120),
        (glow_b, (860, 480, 1560, 1180), 130),
    ):
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(layer).ellipse(box, fill=color)
        bg = Image.alpha_composite(bg, layer.filter(ImageFilter.GaussianBlur(blur)))
    return bg


def panel(path, height, radius, border):
    img = Image.open(path).convert("RGBA")
    width = round(img.width * height / img.height)
    img = img.resize((width, height), Image.LANCZOS)
    mask = Image.new("L", (width, height), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, width - 1, height - 1), radius=radius, fill=255)
    inner = Image.new("L", (width, height), 0)
    ImageDraw.Draw(inner).rounded_rectangle((2, 2, width - 3, height - 3), radius=radius - 2, fill=255)
    img.putalpha(inner)
    img = Image.composite(img, Image.new("RGBA", (width, height), (0, 0, 0, 0)), inner)
    if border:
        d = ImageDraw.Draw(img)
        d.rounded_rectangle((1, 1, width - 2, height - 2), radius=radius, outline=border, width=2)
    return img


def add_panel(canvas, img, x, y, shadow_color, radius):
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle(
        (x + 4, y + 16, x + img.width + 4, y + img.height + 16), radius=radius, fill=shadow_color
    )
    canvas.alpha_composite(sh.filter(ImageFilter.GaussianBlur(24)))
    canvas.alpha_composite(img, (x, y))
    return canvas


def pair_layout(widths, gap, height, top):
    total = sum(widths) + gap * (len(widths) - 1)
    x = (W - total) // 2
    xs = []
    for w in widths:
        xs.append(x)
        x += w + gap
    return xs


def make_light():
    bg = gradient(
        (236, 240, 255), (247, 240, 255),
        (99, 102, 241, 70), (236, 72, 153, 55),
    )
    h = 744
    r = 34
    a = panel(SRC / "popup-light.png", h, r, (255, 255, 255, 200))
    b = panel(SRC / "capturing.png", h, r, (255, 255, 255, 200))
    xs = pair_layout([a.width, b.width], 44, h, 28)
    add_panel(bg, a, xs[0], 28, (50, 40, 120, 120), r)
    add_panel(bg, b, xs[1], 28, (50, 40, 120, 120), r)
    bg.convert("RGB").save(OUT / "edge-screenshot-1.png", optimize=True)


def make_dark():
    bg = gradient(
        (26, 22, 52), (46, 30, 82),
        (139, 92, 246, 85), (236, 72, 153, 45),
    )
    h = 744
    r = 34
    a = panel(SRC / "result.png", h, r, (255, 255, 255, 46))
    b = panel(SRC / "advanced.png", h, r, (255, 255, 255, 46))
    xs = pair_layout([a.width, b.width], 44, h, 28)
    add_panel(bg, a, xs[0], 28, (0, 0, 0, 170), r)
    add_panel(bg, b, xs[1], 28, (0, 0, 0, 170), r)
    bg.convert("RGB").save(OUT / "edge-screenshot-2.png", optimize=True)


def make_en():
    bg = gradient(
        (26, 22, 52), (46, 30, 82),
        (99, 102, 241, 85), (139, 92, 246, 50),
    )
    h = 744
    r = 34
    a = panel(SRC / "popup-en.png", h, r, (255, 255, 255, 46))
    b = panel(SRC / "capturing-en.png", h, r, (255, 255, 255, 46))
    xs = pair_layout([a.width, b.width], 44, h, 28)
    add_panel(bg, a, xs[0], 28, (0, 0, 0, 170), r)
    add_panel(bg, b, xs[1], 28, (0, 0, 0, 170), r)
    bg.convert("RGB").save(OUT / "edge-screenshot-en.png", optimize=True)


if __name__ == "__main__":
    make_light()
    make_dark()
    make_en()
    for name in ("edge-screenshot-1.png", "edge-screenshot-2.png", "edge-screenshot-en.png"):
        print(name, Image.open(OUT / name).size)

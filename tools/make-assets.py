"""Build the logo and app icons from assets/the-nomad-republic.png.

Run from the project folder:  python tools/make-assets.py

- icons/logo-full.png     full logo with the wordmark (white background, used with mix-blend-mode:multiply)
- icons/logo-emblem.png   emblem only (header badge)
- icons/icon-*.png        app icons: emblem on a sunrise / ridge background that matches the app theme
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'assets', 'the-nomad-republic.png')
OUT = os.path.join(ROOT, 'icons')

logo = Image.open(SRC).convert('RGB')
W, H = logo.size

# Emblem = everything above the wordmark. Rows are measured on the 1024x1536 source; scale if different.
k = W / 1024.0
emblem = logo.crop((int(55 * k), 0, int(970 * k), int(1044 * k)))
# trim the empty top margin
a = np.asarray(emblem).astype(int)
ys = np.where((a.min(axis=2) < 225).any(axis=1))[0]
emblem = emblem.crop((0, max(0, ys.min() - 4), emblem.width, emblem.height))


def to_width(im, w):
    return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)


fa = np.asarray(logo).astype(int)
fy = np.where((fa.min(axis=2) < 225).any(axis=1))[0]
fx = np.where((fa.min(axis=2) < 225).any(axis=0))[0]
full = logo.crop((max(0, fx.min() - 10), max(0, fy.min() - 10), min(W, fx.max() + 10), min(H, fy.max() + 10)))
to_width(full, 720).save(os.path.join(OUT, 'logo-full.png'), optimize=True)
to_width(emblem, 512).save(os.path.join(OUT, 'logo-emblem.png'), optimize=True)


def background(size):
    """Sunrise sky, soft sun glow, two tan ridges - the same look as the app header."""
    top, bottom = np.array([255, 243, 220]), np.array([255, 214, 160])
    t = np.linspace(0, 1, size)[:, None, None]
    sky = (top * (1 - t) + bottom * t) * np.ones((1, size, 1))
    img = Image.fromarray(sky.astype('uint8'), 'RGB')

    glow = Image.new('L', (size, size), 0)
    d = ImageDraw.Draw(glow)
    r = size * 0.42
    d.ellipse((size / 2 - r, size * 0.46 - r, size / 2 + r, size * 0.46 + r), fill=150)
    glow = glow.filter(ImageFilter.GaussianBlur(size * 0.12))
    img = Image.composite(Image.new('RGB', (size, size), (255, 190, 110)), img, glow)

    ov = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    s = size
    back = [(0, .80), (.16, .66), (.32, .76), (.52, .60), (.74, .75), (1, .64), (1, 1), (0, 1)]
    front = [(0, .92), (.24, .78), (.42, .88), (.66, .74), (1, .90), (1, 1), (0, 1)]
    d.polygon([(x * s, y * s) for x, y in back], fill=(222, 170, 110, 150))
    d.polygon([(x * s, y * s) for x, y in front], fill=(31, 107, 79, 70))
    return Image.alpha_composite(img.convert('RGBA'), ov).convert('RGB')


def make_icon(size, name, fill):
    bg = background(size)
    em = to_width(emblem, round(size * fill))
    x = (size - em.width) // 2
    y = round(size * 0.47 - em.height / 2)
    region = np.asarray(bg.crop((x, y, x + em.width, y + em.height))).astype(float)
    mult = region * np.asarray(em).astype(float) / 255.0     # white background of the logo drops out
    bg.paste(Image.fromarray(mult.astype('uint8'), 'RGB'), (x, y))
    bg.save(os.path.join(OUT, name), optimize=True)


make_icon(192, 'icon-192.png', 0.80)
make_icon(512, 'icon-512.png', 0.80)
make_icon(512, 'icon-maskable-512.png', 0.62)   # keeps the logo inside the maskable safe zone
make_icon(180, 'apple-touch-icon.png', 0.80)
print('done')

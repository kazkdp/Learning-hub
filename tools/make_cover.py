#!/usr/bin/env python3
"""The front cover of a Library book: front.webp, a printed cover made from a picture the book already has.

  python3 tools/bake-book.py cover <slug>     makes the cover (bake does this too)

The maker designs it with a few lines in story.json, "cover"; this file does the printing. How to design one is in
books/HOW-TO-MAKE-A-BOOK.md, "Designing the cover". It takes the painting off its cream paper and prints it on the
cover's own colour, sets the title in one of a few lettering styles, and adds the author and the little owl.

Needs: pip install pillow numpy
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / 'library/fonts/covers'
PAPER = ROOT / 'kit/art/paper-linen.webp'
SIZE = (640, 800)
W, H = 1280, 1600        # drawn at twice the size, then made smaller, so every edge is smooth
MARGIN = 100
MAX_BYTES = 170_000

# name: (font file, weight, space between lines, letters)
LETTERS = {
    'storybook': ('Caprasimo.ttf', None, .86, None),      # round and old-fashioned: most stories
    'bold': ('LilitaOne.ttf', None, .88, None),           # big and friendly: funny books, machines
    'classic': ('Gloock.ttf', None, .92, None),           # elegant: old tales, mysteries, older readers
    'poster': ('Londrina.ttf', None, .84, str.upper),     # tall cut-out capitals: adventures
    'playful': ('Grandstander.ttf', 850, .88, None),      # drawn by hand: small, gentle, everyday stories
    'bubble': ('Sniglet.ttf', None, .92, None),           # soft and squashy: the youngest books
}
SHELF_LETTERS = {'Everyday stories': 'playful', 'Tales everyone knows': 'storybook', 'The real world': 'bold', 'Feelings and new places': 'playful',
                 'Mysteries': 'classic', 'Poems and plays': 'storybook', 'Strange and funny': 'storybook'}
CLOTHS = {'clay': '#A84F3C', 'blue': '#2C5A8C', 'sage': '#486B50', 'gold': '#C98F2B', 'teal': '#26646C', 'lavender': '#66518F'}
# The Library's own pen names, one for each shelf, so every book on a shelf is by the same author. None is a real person.
AUTHORS = {'Everyday stories': 'Hettie Larkmoor', 'Tales everyone knows': 'Wilf Tansyfield', 'The real world': 'Tobias Wrenmoor',
           'Feelings and new places': 'Nell Brackenby', 'Mysteries': 'Edmund Harrowgale', 'Poems and plays': 'Orla Fennimoor',
           'Strange and funny': 'Dottie Plumridge'}
KEYS = {'page', 'ground', 'ink', 'title', 'letters', 'place', 'zoom', 'x', 'y', 'arch', 'paper', 'wash', 'floor', 'holes', 'by', 'line'}


def rgb(colour):
    return tuple(int(colour.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))


def light(colour):
    r, g, b = rgb(colour)
    return .3 * r + .59 * g + .11 * b


def problems(story):
    """What is wrong with "cover" in story.json, in words the maker can act on."""
    c, out = story.get('cover') or {}, []
    colour = lambda v: isinstance(v, str) and len(v) == 7 and v[0] == '#' and all(x in '0123456789abcdefABCDEF' for x in v[1:])
    if not c:
        return ['"cover" is missing: design the cover (see "Designing the cover" in HOW-TO-MAKE-A-BOOK.md)']
    out += [f'"cover" has "{k}", which is not one of {", ".join(sorted(KEYS))}' for k in c if k not in KEYS]
    ground = c.get('ground', '#000000')
    if not (colour(ground) or isinstance(ground, list) and len(ground) == 2 and all(map(colour, ground))):
        out.append('"cover.ground" is a colour such as "#2F5A53", or two of them, top and bottom')
    if not colour(c.get('ink', '#000000')):
        out.append('"cover.ink" is the colour of the title, such as "#FFF3D6"')
    if c.get('letters', 'bold') not in LETTERS:
        out.append(f'"cover.letters" is one of {", ".join(LETTERS)}')
    if c.get('place', 'top') not in ('top', 'bottom'):
        out.append('"cover.place" is where the title goes: top or bottom')
    if c.get('page', 1) not in range(1, len(story.get('pages') or []) + 1):
        out.append('"cover.page" must be the number of one of the pages')
    if 'title' in c and ' '.join(c['title']) != story.get('title'):
        out.append('"cover.title" must be the book\'s title, cut into lines')
    if not all(isinstance(p, list) and len(p) == 2 and all(0 <= v < 1 for v in p) for p in c.get('holes', [])):
        out.append('"cover.holes" is a list of points in the picture, such as [[0.21, 0.49]]')
    if not .6 <= c.get('zoom', 1.4) <= 3:
        out.append('"cover.zoom" is how big the picture is, from 0.6 to 3')
    return out


# ---------- The painting ----------

def off_the_paper(picture, keep_paper=False, wash=0, floor=None, holes=()):
    """The painting without the plain paper round it. Paper is only taken away where it is joined to the edge of the
    picture, so a white apron or a pale face stays; soft painted edges stay soft."""
    a = np.asarray(picture.convert('RGB'), dtype=np.float32)
    if keep_paper:
        return Image.fromarray(a.astype(np.uint8)).convert('RGBA')
    h, w = a.shape[:2]
    # the paper's colour: the commonest pale colour round the edge
    rim = np.concatenate([a[:14].reshape(-1, 3), a[:, :14].reshape(-1, 3), a[:, -14:].reshape(-1, 3)])
    pale = rim[rim.min(1) > 175]
    if len(pale) < 400:
        return picture.convert('RGBA')
    paper = np.median(pale, axis=0)
    solid = np.clip((np.abs(a - paper).max(2) - 9) / 62, 0, 1)

    small = np.asarray(Image.fromarray((solid * 255).astype(np.uint8)).resize((w // 3, h // 3), Image.BILINEAR), dtype=np.float32) / 255
    # a painted edge fades slowly and a figure's outline is sharp: the paper may run through the first, never the second
    gx, gy = np.zeros_like(small), np.zeros_like(small)
    gx[:, 1:-1], gy[1:-1] = small[:, 2:] - small[:, :-2], small[2:] - small[:-2]
    line = np.hypot(gx, gy) > .2
    line = np.asarray(Image.fromarray((line * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))) > 0
    open_, found = ((small < .8) & ~(line & (small > .1))) | (small < wash), np.zeros(small.shape, bool)
    bare = small < .12
    found[0], found[-1], found[:, 0], found[:, -1] = bare[0], bare[-1], bare[:, 0], bare[:, -1]
    for x, y in holes:         # bare paper that the painting closes in, such as the gap inside a handle
        found[int(y * found.shape[0]), int(x * found.shape[1])] = True
    while True:
        grown = found.copy()
        grown[1:] |= found[:-1]; grown[:-1] |= found[1:]; grown[:, 1:] |= found[:, :-1]; grown[:, :-1] |= found[:, 1:]
        grown &= open_
        if grown.sum() == found.sum():
            break
        found = grown
    outside = Image.fromarray((found * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).resize((w, h), Image.BILINEAR).filter(ImageFilter.GaussianBlur(1.6))
    out = np.asarray(outside, dtype=np.float32) / 255
    if floor is not None:      # below this height nothing is taken away: a floor or a road stays whole
        out = out * np.clip((floor + .012 - np.arange(h, dtype=np.float32) / h) / .024, 0, 1)[:, None]
    alpha = 1 - out * (1 - solid)
    clean = (a - paper * (1 - alpha[..., None])) / np.maximum(alpha[..., None], .05)      # no cream left in the soft edges
    clean = np.where(alpha[..., None] > .05, clean, a)
    return Image.fromarray(np.dstack([np.clip(clean, 0, 255), alpha * 255]).astype(np.uint8), 'RGBA')


def soft_sides(art, left, top, right, bottom):
    """A picture that stops before the edge of the cover fades out instead of ending in a line."""
    w, h = art.size
    x, y = np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)
    ramp = lambda v, on, size: np.clip(v / size, 0, 1) if on else np.ones_like(v)
    across = ramp(x, left, w * .1) * ramp(w - 1 - x, right, w * .1)
    down = ramp(y, top, h * .2) * ramp(h - 1 - y, bottom, h * .1)
    fade = down[:, None] * across[None]
    fade = fade * fade * (3 - 2 * fade)
    art.putalpha(ImageChops.multiply(art.getchannel('A'), Image.fromarray((fade * 255).astype(np.uint8))))
    return art


# ---------- The words ----------

def font_of(name, size):
    file, weight, *_ = LETTERS[name]
    font = ImageFont.truetype(str(FONTS / file), size)
    if weight:
        font.set_variation_by_axes([weight])
    return font


def lines_of(title):
    """The title in lines of about the same length, when the maker hasn't said."""
    words = title.split()
    count = min(len(words), 1 if len(title) < 9 else 2 if len(title) < 17 else 3)
    best = None
    def cuts(i, left):
        if left == 1:
            yield [' '.join(words[i:])]
            return
        for j in range(i + 1, len(words) - left + 2):
            for rest in cuts(j, left - 1):
                yield [' '.join(words[i:j])] + rest
    for way in cuts(0, count):
        longest = max(map(len, way))
        if best is None or longest < best[0]:
            best = (longest, way)
    return best[1]


def lettering(lines, name, ink, room, arch):
    """The title on its own clear sheet. Every line is as big as its width allows, but no line shouts over the others."""
    change = LETTERS[name][3] or (lambda s: s)
    lines = [change(x) for x in lines]
    wide, tall = room
    sizes = []
    for text in lines:
        box = font_of(name, 200).getbbox(text)
        sizes.append(200 * wide / (box[2] - box[0]))
    least = min(sizes)
    small = {'the', 'and', 'and the', 'of', 'on the', 'a', 'in the', 'on', 'of the'}
    sizes = [min(s, least * 1.5, 330) * (.62 if t.lower() in small else 1) for s, t in zip(sizes, lines)]
    step = LETTERS[name][2]
    scale = min(1, tall / sum(s * step for s in sizes))
    sizes = [s * scale for s in sizes]
    sheet = Image.new('L', (W, int(sum(sizes) * step + 260)), 0)
    draw, y = ImageDraw.Draw(sheet), 60
    for text, size in zip(lines, sizes):
        font = font_of(name, int(size))
        box = draw.textbbox((0, 0), text, font=font, anchor='ls')
        y += size * step
        draw.text((W / 2 - (box[0] + box[2]) / 2, y - size * .12), text, font=font, fill=255, anchor='ls')
    if arch:
        a, x = np.asarray(sheet), np.arange(W)
        drop = arch * 60 * ((x - W / 2) / (W / 2)) ** 2
        drop -= drop.min()
        rows = np.arange(a.shape[0] + int(drop.max()) + 1)
        out = np.stack([np.interp(rows - drop[col], rows[:a.shape[0]], a[:, col], 0, 0) for col in x], 1)
        sheet = Image.fromarray(out.astype(np.uint8))
    return sheet.crop((0, sheet.getbbox()[1], W, sheet.getbbox()[3]))


def spaced(draw, middle, y, text, font, fill, gap):
    width = sum(draw.textlength(c, font=font) for c in text) + gap * (len(text) - 1)
    x = middle - width / 2
    for c in text:
        draw.text((x, y), c, font=font, fill=fill, anchor='ls')
        x += draw.textlength(c, font=font) + gap
    return width


def owl(size, ink, hole):
    """The Library's own mark, as a publisher has on every book."""
    s = size / 100
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    box = lambda x0, y0, x1, y1: (x0 * s, y0 * s, x1 * s, y1 * s)
    d.polygon([(p[0] * s, p[1] * s) for p in ((20, 6), (42, 22), (58, 22), (80, 6), (82, 50), (18, 50))], fill=ink)
    d.ellipse(box(17, 16, 83, 94), fill=ink)
    for x in (37, 63):
        d.ellipse(box(x - 13, 29, x + 13, 55), fill=hole)
        d.ellipse(box(x - 5.5, 37, x + 5.5, 48), fill=ink)
    d.polygon([(45 * s, 53 * s), (55 * s, 53 * s), (50 * s, 63 * s)], fill=hole)
    return im


# ---------- The cover ----------

def ground_of(colours):
    top, low = (colours, colours) if isinstance(colours, str) else colours
    y = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
    y = np.clip((y - .3) / .5, 0, 1)
    base = np.array(rgb(top), np.float32) * (1 - y) + np.array(rgb(low), np.float32) * y
    yy, xx = np.mgrid[0:H:8, 0:W:8].astype(np.float32)
    glow = np.exp(-(((xx - W * .5) / (W * .62)) ** 2 + ((yy - H * .46) / (H * .5)) ** 2))
    glow = np.asarray(Image.fromarray((glow * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), dtype=np.float32)[..., None] / 255
    return Image.fromarray(np.clip(base * (.86 + .2 * glow) + 7 * glow, 0, 255).astype(np.uint8))


def linen(im):
    """The weave of the cloth and paper, printed over everything, very lightly."""
    tile = Image.open(PAPER)
    tile = (Image.alpha_composite(Image.new('RGBA', tile.size, (128, 128, 128, 255)), tile.convert('RGBA'))).convert('L').resize((512, 512))
    t = np.asarray(tile, np.float32)
    t = (t - t.mean()) / max(1, t.std())
    full = np.tile(t, (H // 512 + 1, W // 512 + 1))[:H, :W, None]
    return Image.fromarray(np.clip(np.asarray(im, np.float32) + full * 2.6, 0, 255).astype(np.uint8))


def make_cover(folder, story):
    c = story.get('cover') or {}
    page = c.get('page') or story.get('coverPage') or 1
    ground = c.get('ground') or CLOTHS[story.get('cloth', 'sage')]
    colours = [ground] if isinstance(ground, str) else ground
    place = c.get('place', 'top')
    behind = colours[0] if place == 'top' else colours[-1]
    ink = c.get('ink') or ('#FFF3D6' if light(behind) < 150 else '#2B2A3A')
    im = ground_of(ground).convert('RGBA')

    # the painting: "zoom" 1 is as wide as the cover; "x" and "y" are the point of the painting that sits in the middle of its space
    art = off_the_paper(Image.open(folder / f'art/p{page:02d}.webp'), c.get('paper', False), c.get('wash', 0), c.get('floor'), c.get('holes', []))
    zoom = c.get('zoom', 1.4)
    aw, ah = int(W * zoom), int(W * zoom * art.height / art.width)
    art = art.resize((aw, ah), Image.LANCZOS)
    left = int(W / 2 - aw * c.get('x', .5))
    top = int(H * (.62 if place == 'top' else .38) - ah * c.get('y', .5))
    art = soft_sides(art, left > 0, top > 0, left + aw < W, top + ah < H)
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    layer.paste(art, (left, top))
    im = Image.alpha_composite(im, layer)

    # the title
    room = (W - 2 * MARGIN, H * .36)
    words = lettering(c.get('title') or lines_of(story['title']), c.get('letters') or SHELF_LETTERS.get(story['topic'], 'storybook'), ink, room, c.get('arch', 0))
    line = c.get('line')
    title_top = (150 if line else 96) if place == 'top' else H - 210 - words.height
    # a little of the cover's own colour behind the words, so they always stand out from the painting
    haze = Image.new('L', (W, H), 0)
    haze.paste(words, (0, title_top))
    haze = haze.resize((W // 8, H // 8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(9)).resize((W, H), Image.BICUBIC)
    im.paste(Image.new('RGB', (W, H), rgb(behind)), (0, 0), haze.point(lambda v: int(v * .78)))
    dark = light(ink) > light(behind)
    shade = Image.new('L', (W, H), 0)
    shade.paste(words, (0, title_top + (7 if dark else 0)))
    if dark:
        im.paste(Image.new('RGB', (W, H), tuple(int(v * .45) for v in rgb(behind))), (0, 0), shade.filter(ImageFilter.GaussianBlur(5)).point(lambda v: int(v * .6)))
    full = Image.new('L', (W, H), 0)
    full.paste(words, (0, title_top))
    im.paste(Image.new('RGB', (W, H), rgb(ink)), (0, 0), full)

    # the author, the owl, and a line above the title if there is one
    small = lambda size: font_of('playful', size)
    foot = colours[-1] if place == 'top' else colours[0]
    by = c.get('by') or ('Retold by ' if story['topic'] == 'Tales everyone knows' else '') + AUTHORS.get(story['topic'], AUTHORS['Everyday stories'])
    shown = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(shown)
    by_y = H - 78
    size = 62
    font = ImageFont.truetype(str(FONTS / 'Gloock.ttf'), size)
    d.text((MARGIN - 14, by_y), by, font=font, fill=255, anchor='ls')
    if line:
        spaced(d, W / 2, 106, line.upper(), ImageFont.truetype(str(FONTS / 'LilitaOne.ttf'), 40), 255, 7)
    foot_ink = c.get('ink') if c.get('ink') and abs(light(c['ink']) - light(foot)) > 90 else ('#FFF3D6' if light(foot) < 150 else '#2B2A3A')
    band = np.clip((np.arange(H, dtype=np.float32) - (H - 270)) / 210, 0, 1)
    band = Image.fromarray(np.repeat((band * 200).astype(np.uint8)[:, None], W, 1))
    im.paste(Image.new('RGB', (W, H), rgb(foot)), (0, 0), band)
    im.paste(Image.new('RGB', (W, H), rgb(foot_ink)), (0, 0), shown)
    mark = owl(104, rgb(foot_ink) + (255,), rgb(foot) + (255,))
    im.paste(mark, (W - MARGIN - 90, H - 156), mark)

    done = linen(im.convert('RGB')).resize(SIZE, Image.LANCZOS)
    out = folder / 'front.webp'
    for quality in (88, 80, 72, 62):
        done.save(out, quality=quality, method=6)
        if out.stat().st_size <= MAX_BYTES:
            break
    return out

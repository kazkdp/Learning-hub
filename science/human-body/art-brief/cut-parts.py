#!/usr/bin/env python3
"""Cut a finished plate into its parts, so one bone, muscle or organ can lift off the painted body.

  python cut-parts.py            cut every view in parts.json
  python cut-parts.py skeleton   cut one view

Run it after prepare.py has made the plate and its outline (outlines/). For each view it writes ../art/parts/:
  <view>-base.webp        the plate with its parts taken out and the paper behind them filled in
  <view>-<part>[-l].webp  each part with its own soft shadow (-l: the one on the viewer's left)
and ../art/parts.js (window.BodyParts), which also carries the tap areas and label points, so the picture and its
taps are always made from the same shapes. The review picture shows every part in its own colour."""
import json, sys, hashlib
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
ART, OUT, REVIEW = HERE.parent / 'art', HERE.parent / 'art' / 'parts', HERE / 'review'
SPEC = json.loads((HERE / 'parts.json').read_text())
BOX = {'inside': (136, 12, 228, 496)}
BODY = (40, 8, 420, 900)


def mirror(p):
    return [[500 - x, y] for x, y in p]


def of_colour(rgb, name):
    """Which pixels are this kind of paper? Told apart by how yellow or red the paper is, not by how light it is."""
    r, g, b = (rgb[..., i].astype(np.float32) for i in range(3))
    k = b / np.maximum(r, 1)
    if name == 'bone':
        return (k > .765) & (k < .9) & (r > 200)
    if name == 'red':
        return k < .62
    if name == 'gold':
        return (k < .56) & (g / np.maximum(r, 1) > .70) & (r > 192)
    if name == 'pink':
        return (k < .66) & (r > 205)
    if name == 'brown':
        return (k < .5) & (g < 135)
    return np.ones(k.shape, bool)


def shape(size, pts, box, k):
    m = Image.new('L', size, 0)
    ImageDraw.Draw(m).polygon([((x - box[0]) * k, (y - box[1]) * k) for x, y in pts], fill=255)
    return m


def grow(mask, px):
    for step in [5] * (int(px) // 2) + [3] * (int(px) % 2):   # small steps: much quicker than one big one
        mask = mask.filter(ImageFilter.MaxFilter(step))
    return mask


def tidy(mask, solid):
    """No crumbs; and for a solid part (the skull) no holes."""
    mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    if solid:
        around = Image.new('L', (mask.width + 2, mask.height + 2), 0)
        around.paste(mask, (1, 1))
        ImageDraw.floodfill(around, (0, 0), 128)
        mask = around.crop((1, 1, mask.width + 1, mask.height + 1)).point(lambda v: 0 if v == 128 else 255)
    return mask


def spread(a, keep):
    """The kept paper's colour, spread smoothly over everything else: worked out small first, then finer and finer."""
    h, w = keep.shape
    def to(x, size, how):
        return np.asarray(Image.fromarray(x.astype(np.float32)).resize(size, how), np.float32)
    levels, size = [], (w, h)
    while min(size) > 8:
        size = (max(4, size[0] // 2), max(4, size[1] // 2))
        levels.append(size)
    k = keep.astype(np.float32)
    out = np.empty_like(a)
    for c in range(3):
        fill = np.full((levels[-1][1], levels[-1][0]), a[..., c][keep].mean(), np.float32)
        for size in reversed(levels):
            n = to(k, size, Image.BOX)
            own = to(a[..., c] * k, size, Image.BOX) / np.maximum(n, 1e-3)
            n = np.clip(n * 3, 0, 1)
            fill = own * n + to(fill, size, Image.BILINEAR) * (1 - n)
        out[..., c] = to(fill, (w, h), Image.BILINEAR)
    return out


def fill_paper(rgb, holes, good):
    """Fill the holes with the paper round them: its colour spreads in, and a little grain is laid on top."""
    a = rgb.astype(np.float32)
    paper = spread(a, good & ~holes)
    grain = np.random.default_rng(4).normal(128, 12, a.shape[:2]).clip(0, 255).astype(np.uint8)
    grain = (np.asarray(Image.fromarray(grain).filter(ImageFilter.GaussianBlur(.8)), np.float32) - 128) * .45
    soft = np.asarray(Image.fromarray((holes * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5)), np.float32)[..., None] / 255
    return np.clip(a * (1 - soft) + (paper + grain[..., None]) * soft, 0, 255).astype(np.uint8)


def version(path):
    return hashlib.sha1(path.read_bytes()).hexdigest()[:8]


def cut(view, spec):
    box = BOX.get(view, BODY)
    img = Image.open(ART / f'{spec["plate"]}.webp').convert('RGB')
    rgb = np.asarray(img)
    k = img.width / box[2]
    figure = Image.open(HERE / 'outlines' / f'{spec["plate"]}.png').convert('L')
    body = np.asarray(figure) > 0
    figure = figure.filter(ImageFilter.MinFilter(5))         # (its very edge is half page)
    taken, wide = Image.new('L', img.size, 0), Image.new('L', img.size, 0)
    cuts = []
    for part in spec['parts']:
        halves = [(1, part['p']), (-1, mirror(part['p']))] if part.get('pair') else [(0, part['p'])]
        for half, pts in halves:
            inside = shape(img.size, pts, box, k)
            m = Image.fromarray((of_colour(rgb, part.get('colour', spec['colour'])) * 255).astype(np.uint8))
            m = tidy(ImageChops.multiply(ImageChops.multiply(m, inside), figure), part.get('solid'))
            m = ImageChops.multiply(grow(m, round(spec['grow'] * k * .6)), ImageChops.invert(taken))
            m = ImageChops.multiply(m, grow(inside, 3))
            taken = ImageChops.lighter(taken, m)
            if not part.get('tight'):                        # (hands and feet: the page is too close to patch widely)
                wide = ImageChops.lighter(wide, m)
            cuts.append((part['id'], half, m))
    # the paper behind: patch the parts, their shadows, and the narrow strips of shadow between them
    px = lambda units: round(units * k * .6)
    near = px(spec['patch'])
    strips = grow(wide, near * 2)
    for _ in range(near // 2):
        strips = strips.filter(ImageFilter.MinFilter(5))
    holes = np.array(ImageChops.lighter(grow(taken, near // 2), strips)) > 0
    a = rgb.astype(np.float32)
    holes[:round((spec.get('below', 0) - box[1]) * k) if 'below' in spec else 0] = False     # (leave the mouth alone)
    ratio = a[..., 2] / np.maximum(a[..., 0], 1)
    skin = np.median(a[body & ~holes & (ratio < .87)], 0)
    good = body & (np.abs(a - skin).max(-1) < 22)
    base = fill_paper(rgb, holes & body, good)
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob(f'{view}-*.webp'):
        old.unlink()
    f = OUT / f'{view}-base.webp'
    Image.fromarray(base).save(f, 'WEBP', quality=84, method=6)
    out = {'base': f'human-body/art/parts/{f.name}?v={version(f)}', 'box': list(box), 'parts': [], 'hits': {}, 'anchors': {}}
    review = Image.fromarray(base)
    size = f.stat().st_size
    for i, (pid, half, m) in enumerate(cuts):
        bb = m.getbbox()
        if not bb:
            raise ValueError(f'{view}: nothing found for {pid}. Check its shape in parts.json.')
        pad = 14
        bb = (max(0, bb[0] - pad), max(0, bb[1] - pad), min(img.width, bb[2] + pad), min(img.height, bb[3] + pad))
        alpha = m.crop(bb).filter(ImageFilter.GaussianBlur(.8))
        shade = ImageChops.offset(alpha, 2, 4).filter(ImageFilter.GaussianBlur(3.2)).point(lambda v: int(v * .36))
        piece = Image.new('RGBA', alpha.size, (70, 45, 22, 0)); piece.putalpha(shade)
        top = img.crop(bb).convert('RGBA'); top.putalpha(alpha)
        piece.alpha_composite(top)
        again = next(q for q in spec['parts'] if q['id'] == pid).get('repeat')
        if again:                                            # the backbone runs on behind the breastbone: its hidden bones are drawn again
            row = lambda y: round((y - box[1]) * k) - bb[1]
            y0, y1, (a0, a1) = *map(row, again['fill']), map(row, again['take'])
            bone, step = piece.crop((0, a0, piece.width, a1)), (y1 - y0) / again['times']
            piece.paste((0, 0, 0, 0), (0, y0, piece.width, y1))
            for n in range(again['times']):
                piece.alpha_composite(bone, (0, round(y0 + n * step)))
        name = f'{view}-{pid}' + ('-l' if half == -1 else '')
        f = OUT / f'{name}.webp'
        piece.save(f, 'WEBP', quality=84, method=6)
        size += f.stat().st_size
        out['parts'].append({'id': pid, 'half': half, 'src': f'human-body/art/parts/{f.name}?v={version(f)}',
                             'x': round(box[0] + bb[0] / k, 2), 'y': round(box[1] + bb[1] / k, 2), 'w': round((bb[2] - bb[0]) / k, 2), 'h': round((bb[3] - bb[1]) / k, 2)})
        tint = Image.new('RGB', alpha.size, [(214, 93, 80), (80, 140, 200), (90, 170, 110), (220, 170, 60), (150, 110, 190)][i % 5])
        review.paste(Image.blend(img.crop(bb), tint, .45), bb[:2], alpha)
    behind = {p['id'] for p in spec['parts'] if p.get('behind')}
    out['parts'].sort(key=lambda p: p['id'] not in behind)   # (drawn first, under the others)
    for part in spec['parts']:
        out['hits'][part['id']] = [{'p': part['p']}] + ([{'p': mirror(part['p'])}] if part.get('pair') else [])
        xs, ys = [x for x, _ in part['p']], [y for _, y in part['p']]
        out['anchors'][part['id']] = [round((min(xs) + max(xs)) / 2), round((min(ys) + max(ys)) / 2)]
    out['hits'].update(spec.get('tap', {})); out['hits'].update(spec.get('areas', {}))
    for name, ids in spec.get('joined', {}).items():
        out['hits'][name] = [h for i in ids for h in out['hits'][i]]
    out['anchors'].update(spec.get('anchors', {}))
    for name, same in spec.get('names', {}).items():
        out['hits'][name], out['anchors'][name] = out['hits'][same], out['anchors'][same]
    out['same'] = {**spec.get('names', {}), **spec.get('joined', {})}
    pair = Image.new('RGB', (img.width * 2 + 10, img.height), 'white')
    pair.paste(Image.fromarray(base), (0, 0)); pair.paste(review, (img.width + 10, 0))
    pair.resize((pair.width * 1100 // pair.height, 1100)).save(REVIEW / f'parts-{view}.jpg', quality=78)
    print(f'{view}: {len(cuts)} parts, {size / 1024:.0f} KB')
    return out


def main():
    f = ART / 'parts.js'
    head = '/* Made by art-brief/cut-parts.py from parts.json and the finished plates. Never edit by hand. */\nwindow.BodyParts = '
    done = json.loads(f.read_text().split('window.BodyParts = ', 1)[1].rstrip().rstrip(';')) if f.exists() else {}
    for view in sys.argv[1:] or [v for v in SPEC if v != 'about']:
        done[view] = cut(view, SPEC[view])
    f.write_text(head + json.dumps(done, separators=(',', ':')) + ';\n')


if __name__ == '__main__':
    main()

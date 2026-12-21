#!/usr/bin/env python3
"""My Body: turn Nano Banana pictures into the app's finished art.

Run from anywhere:
    python3 science/human-body/art-brief/prepare.py body-front        # one picture
    python3 science/human-body/art-brief/prepare.py --batch 1         # every picture of batch 1 found in incoming/
    python3 science/human-body/art-brief/prepare.py --check           # check everything already in ../art/

Needs Python 3.9+ with Pillow and numpy:  pip install pillow numpy

For each picture it:
  1. reads incoming/<file>.png (transparent background, or flat bright green #00FF00);
  2. checks the canvas shape matches the guide, and scales it to the guide's size;
  3. lines the painted body up with the guide's outline, and measures how well it fits;
  4. adds the same thin off-white paper edge to every piece;
  5. cuts it to the app's frame (a plate) or to the piece itself (a piece);
  6. saves ../art/<file>.webp, small enough for the page;
  7. updates ../art/manifest.js, which the app reads by itself;
  8. saves review/<file>.jpg: the guide, the result over the guide's outline, and the result.
It stops with FAIL when a picture can't be used, and says why. WARN means: look at the review picture.
"""
import json, sys, hashlib, argparse
from pathlib import Path

try:
    import numpy as np
    from PIL import Image, ImageFilter, ImageDraw
except ImportError:
    sys.exit('Needs Pillow and numpy:  pip install pillow numpy')

HERE = Path(__file__).resolve().parent
ART = HERE.parent / 'art'
INCOMING = HERE / 'incoming'
REVIEW = HERE / 'review'
SPEC = json.loads((HERE / 'pieces.json').read_text(encoding='utf-8'))

FIT_FAIL, FIT_WARN = 0.86, 0.93          # how much of the painted outline must match the guide's
PLATE_KB_WARN, PLATE_KB_FAIL = 260, 420
PIECE_KB_WARN, PIECE_KB_FAIL = 70, 140


def all_pieces():
    out = {}
    for b, batch in SPEC['batches'].items():
        for p in batch.get('pieces', []):
            out[p['file']] = dict(p, batch=b)
    return out


def hex_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def key_alpha(rgb):
    """Alpha from a flat green background, with the green fringe taken out of the edge pixels."""
    a = rgb.astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    greenness = g - np.maximum(r, b)                      # 0 for skin and paper, ~255 for #00FF00
    alpha = np.clip(1.0 - (greenness - 40) / 120.0, 0, 1)
    spill = greenness > 0
    a[..., 1] = np.where(spill, np.minimum(g, np.maximum(r, b) + 8), g)   # despill
    return a.clip(0, 255).astype(np.uint8), (alpha * 255).astype(np.uint8)


def load_rgba(path):
    im = Image.open(path)
    im.load()
    if im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info):
        im = im.convert('RGBA')
        arr = np.array(im)
        if (arr[..., 3] < 250).mean() > 0.05:               # a real transparent background
            clear = arr[..., 3] < 8                           # hidden colour under clear pixels would bleed into the edges
            arr[clear, :3] = hex_rgb(SPEC.get('edgeColour', '#FAF7F0'))
            rgb, _ = key_alpha(arr[..., :3])                  # take any green fringe out too
            return np.dstack([rgb, arr[..., 3]]), 'transparent'
        rgb = arr[..., :3]
    else:
        rgb = np.array(im.convert('RGB'))
    rgb, alpha = key_alpha(rgb)
    if (alpha < 128).mean() < 0.05:
        raise ValueError('no transparent or green background found. Use a transparent background or flat #00FF00 green.')
    return np.dstack([rgb, alpha]), 'green'


def bbox(mask):
    ys, xs = np.nonzero(mask)
    if len(xs) == 0:
        raise ValueError('the picture is empty')
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def fit(a, b):
    """Intersection over union of two masks."""
    inter = np.logical_and(a, b).sum()
    union = np.logical_or(a, b).sum()
    return inter / union if union else 0.0


def register(rgba, guide_mask):
    """Scale and move the painted picture so its outline sits on the guide's. Returns the moved picture."""
    H, W = guide_mask.shape
    gx0, gy0, gx1, gy1 = bbox(guide_mask)
    m = rgba[..., 3] > 128
    ox0, oy0, ox1, oy1 = bbox(m)
    s = (gy1 - gy0) / (oy1 - oy0)                     # match the height (the pose sets the width)
    sw = (gx1 - gx0) / (ox1 - ox0)
    im = Image.fromarray(rgba, 'RGBA')
    nw, nh = max(1, round(im.width * s)), max(1, round(im.height * s))
    im = im.resize((nw, nh), Image.LANCZOS)
    cx = (gx0 + gx1) / 2 - ((ox0 + ox1) / 2) * s
    cy = gy0 - oy0 * s
    canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    dx, dy = int(round(cx)), int(round(cy))
    sx0, sy0 = max(0, -dx), max(0, -dy)                 # the part of the moved picture that lands on the canvas
    sx1, sy1 = min(nw, W - dx), min(nh, H - dy)
    if sx1 > sx0 and sy1 > sy0:
        canvas.alpha_composite(im.crop((sx0, sy0, sx1, sy1)), (dx + sx0, dy + sy0))
    return np.array(canvas), s, abs(sw / s - 1)


def paper_edge(rgba, px, colour):
    """The same thin off-white cut-paper edge round every shape."""
    alpha = Image.fromarray(rgba[..., 3])
    solid = alpha.point(lambda v: 255 if v > 110 else 0)
    grown = solid.filter(ImageFilter.GaussianBlur(px * 0.6)).point(lambda v: 255 if v > 18 else 0)
    grown = grown.filter(ImageFilter.GaussianBlur(0.8))
    under = Image.new('RGBA', alpha.size, colour + (0,))
    under.putalpha(grown)
    top = Image.fromarray(rgba, 'RGBA')
    under.alpha_composite(top)
    return np.array(under)


def save_webp(img, path, budget_warn, budget_fail, notes):
    for q in (86, 80, 74, 68):
        img.save(path, 'WEBP', quality=q, method=6)
        kb = path.stat().st_size / 1024
        if kb <= budget_warn:
            break
    if kb > budget_fail:
        raise ValueError(f'{path.name} is {kb:.0f} KB even at low quality (limit {budget_fail} KB). Paint fewer tiny textures.')
    if kb > budget_warn:
        notes.append(f'WARN {kb:.0f} KB, over {budget_warn} KB')
    return kb


def review_sheet(name, guide_rgb, guide_mask, placed, frame):
    """Guide | result over the guide's outline (magenta) | result. Saved small, for a quick look."""
    H, W = guide_mask.shape
    paper = Image.new('RGB', (W, H), (246, 242, 234))
    res = paper.copy(); res.paste(Image.fromarray(placed, 'RGBA'), (0, 0), Image.fromarray(placed, 'RGBA'))
    over = res.copy()
    edge = Image.fromarray((guide_mask * 255).astype(np.uint8)).filter(ImageFilter.FIND_EDGES).point(lambda v: 255 if v > 0 else 0)
    edge = edge.filter(ImageFilter.MaxFilter(5))
    over.paste((230, 0, 160), (0, 0), edge)
    d = ImageDraw.Draw(over)
    if frame:
        d.rectangle([frame['x'], frame['y'], frame['x'] + frame['w'], frame['y'] + frame['h']], outline=(0, 120, 255), width=3)
    sheet = Image.new('RGB', (W * 3 + 40, H), (255, 255, 255))
    sheet.paste(Image.fromarray(guide_rgb), (0, 0)); sheet.paste(over, (W + 20, 0)); sheet.paste(res, (2 * W + 40, 0))
    k = 1400 / sheet.height if sheet.height > 1400 else 1
    sheet = sheet.resize((int(sheet.width * k), int(sheet.height * k)), Image.LANCZOS)
    REVIEW.mkdir(exist_ok=True)
    sheet.save(REVIEW / f'{name}.jpg', quality=78)


def read_manifest():
    p = ART / 'manifest.json'
    return json.loads(p.read_text(encoding='utf-8')) if p.exists() else {'plates': {}, 'pieces': {}}


def write_manifest(man):
    ART.mkdir(exist_ok=True)
    (ART / 'manifest.json').write_text(json.dumps(man, indent=2, sort_keys=True) + '\n', encoding='utf-8')
    js = ('/* My Body: the painted art the app uses. WRITTEN BY art-brief/prepare.py: do not edit by hand.\n'
          '   plates fill a picture\'s whole frame; pieces sit on top at x, y, w, h (the picture\'s own units). */\n'
          'window.BodyPlates = ' + json.dumps(man['plates'], indent=2, sort_keys=True) + ';\n'
          'window.BodyPieces = ' + json.dumps(man['pieces'], indent=2, sort_keys=True) + ';\n')
    (ART / 'manifest.js').write_text(js, encoding='utf-8')


def prepare(name, spec):
    notes = []
    src = INCOMING / f'{name}.png'
    if not src.exists():
        alt = [p for p in INCOMING.glob(f'{name}.*')]
        if not alt:
            raise ValueError(f'no picture at {src}')
        src = alt[0]
    rgba, bg = load_rgba(src)
    W, H = spec['canvas']
    h0, w0 = rgba.shape[:2]
    if abs((w0 / h0) / (W / H) - 1) > 0.03:
        raise ValueError(f'canvas is {w0}x{h0}, but it must be the guide\'s shape, {W}x{H} ({W / H:.3f}). Ask for the same aspect ratio as the guide.')
    if (w0, h0) != (W, H):
        rgba = np.array(Image.fromarray(rgba, 'RGBA').resize((W, H), Image.LANCZOS))
    guide = np.array(Image.open(HERE / spec['guide']).convert('RGB'))
    _, gmask = key_alpha(guide)
    gmask = gmask > 128
    placed, s, shape_diff = register(rgba, gmask)
    score = fit(placed[..., 3] > 128, gmask)
    if shape_diff > 0.06:
        notes.append(f'WARN the body is {shape_diff * 100:.0f}% wider or narrower than the guide')
    if score < FIT_FAIL:
        review_sheet(name, guide, gmask, placed, spec.get('frame'))
        raise ValueError(f'the outline only matches the guide {score * 100:.0f}% (needs {FIT_FAIL * 100:.0f}%). Repaint keeping the guide\'s exact pose and outline. See review/{name}.jpg')
    if score < FIT_WARN:
        notes.append(f'WARN the outline matches the guide {score * 100:.0f}%: check review/{name}.jpg')
    edged = paper_edge(placed, SPEC.get('edgePx', 6), hex_rgb(SPEC.get('edgeColour', '#FAF7F0')))
    review_sheet(name, guide, gmask, edged, spec.get('frame'))
    man = read_manifest()
    out = ART / f'{name}.webp'
    ART.mkdir(exist_ok=True)
    if spec['kind'] == 'plate':
        f = spec['frame']
        img = Image.fromarray(edged, 'RGBA').crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))
        kb = save_webp(img, out, PLATE_KB_WARN, PLATE_KB_FAIL, notes)
        v = hashlib.sha1(out.read_bytes()).hexdigest()[:8]
        man['plates'][spec['view']] = {'src': f'human-body/art/{name}.webp?v={v}', 'file': name}
    else:
        f = spec['frame']
        x0, y0, x1, y1 = bbox(edged[..., 3] > 8)
        pad = 4
        x0, y0, x1, y1 = max(0, x0 - pad), max(0, y0 - pad), min(W, x1 + pad), min(H, y1 + pad)
        img = Image.fromarray(edged, 'RGBA').crop((x0, y0, x1, y1))
        kb = save_webp(img, out, PIECE_KB_WARN, PIECE_KB_FAIL, notes)
        v = hashlib.sha1(out.read_bytes()).hexdigest()[:8]
        to_units = lambda px, py: (f['box'][0] + (px - f['x']) / f['scale'], f['box'][1] + (py - f['y']) / f['scale'])
        ux, uy = to_units(x0, y0)
        man['pieces'].setdefault(spec['view'], [])
        man['pieces'][spec['view']] = [p for p in man['pieces'][spec['view']] if p['file'] != name]
        man['pieces'][spec['view']].append({'file': name, 'part': spec.get('part', name), 'src': f'human-body/art/{name}.webp?v={v}',
                                            'x': round(ux, 2), 'y': round(uy, 2), 'w': round((x1 - x0) / f['scale'], 2), 'h': round((y1 - y0) / f['scale'], 2),
                                            'z': spec.get('z', 0)})
    write_manifest(man)
    return score, kb, bg, notes


def check():
    """Everything in ../art/ is listed, every listed file exists, and sizes are in budget."""
    man = read_manifest()
    problems = []
    listed = set()
    for view, p in man['plates'].items():
        listed.add(p['file'])
    for view, ps in man['pieces'].items():
        for p in ps:
            listed.add(p['file'])
    pieces = all_pieces()
    for name in listed:
        f = ART / f'{name}.webp'
        if not f.exists():
            problems.append(f'{name}: listed but {f.name} is missing'); continue
        kb = f.stat().st_size / 1024
        spec = pieces.get(name)
        if not spec:
            problems.append(f'{name}: not in pieces.json'); continue
        lim = PLATE_KB_FAIL if spec['kind'] == 'plate' else PIECE_KB_FAIL
        if kb > lim:
            problems.append(f'{name}: {kb:.0f} KB, over {lim} KB')
        if spec['kind'] == 'plate':
            w, h = Image.open(f).size
            if (w, h) != (spec['frame']['w'], spec['frame']['h']):
                problems.append(f'{name}: {w}x{h}, should be {spec["frame"]["w"]}x{spec["frame"]["h"]}')
    for f in ART.glob('*'):
        if f.suffix == '.webp' and f.stem not in listed:
            problems.append(f'{f.name}: in art/ but not in the manifest')
        if f.suffix not in ('.webp', '.js', '.json'):
            problems.append(f'{f.name}: only .webp pictures and the manifest belong in art/')
    total = sum(f.stat().st_size for f in ART.glob('*.webp')) / 1024
    print(f'{len(listed)} pictures, {total:.0f} KB in all')
    for p in problems:
        print('FAIL', p)
    return not problems


def main():
    ap = argparse.ArgumentParser(description='Prepare My Body art.')
    ap.add_argument('names', nargs='*')
    ap.add_argument('--batch')
    ap.add_argument('--check', action='store_true')
    a = ap.parse_args()
    if a.check:
        sys.exit(0 if check() else 1)
    pieces = all_pieces()
    names = a.names or [p['file'] for p in SPEC['batches'].get(a.batch or '', {}).get('pieces', []) if list(INCOMING.glob(p['file'] + '.*'))]
    if not names:
        sys.exit('Name a picture (e.g. body-front) or a batch (--batch 1) with pictures in incoming/.')
    ok = True
    for n in names:
        if n not in pieces:
            print(f'FAIL {n}: not in pieces.json'); ok = False; continue
        try:
            score, kb, bg, notes = prepare(n, pieces[n])
            print(f'OK   {n}: outline matches {score * 100:.0f}%, {kb:.0f} KB, {bg} background' + ''.join('\n     ' + x for x in notes))
        except Exception as e:
            print(f'FAIL {n}: {e}'); ok = False
    ok = check() and ok
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()

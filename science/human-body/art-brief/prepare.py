#!/usr/bin/env python3
"""My Body: turn Nano Banana pictures into the app's finished art.

Run from anywhere:
    python3 science/human-body/art-brief/prepare.py body-front        # one picture
    python3 science/human-body/art-brief/prepare.py --batch 1         # every picture of batch 1 found in incoming/
    python3 science/human-body/art-brief/prepare.py --check           # check everything already in ../art/
    python3 science/human-body/art-brief/prepare.py sheet-senses      # a specimen sheet: cuts it into its cut-outs

Needs Python 3.9+ with Pillow and numpy:  pip install pillow numpy

For each picture it:
  1. reads incoming/<file>.png, .webp or .jpg (transparent background, or flat bright green #00FF00);
  2. checks the canvas shape matches the guide, and scales it to the guide's size;
  3. lines the painted body up with the guide's outline, and measures how well it fits;
  4. adds the same thin off-white paper edge to every piece;
  5. cuts it to the app's frame (a plate) or to the piece itself (a piece);
  6. saves ../art/<file>.webp, small enough for the page;
  7. updates ../art/manifest.js, which the app reads by itself;
  8. saves review/<file>.jpg: the guide, the result over the guide's outline, and the result.
It stops with FAIL when a picture can't be used, and says why. WARN means: look at the review picture.

Two more kinds (batch 2, the paper theatre):
  - a POSE plate ("lineUp": "core") is the same figure with its arms in another place. It is lined up by its head,
    body and feet only, so a raised hand doesn't throw it off, and it must sit exactly where the standing plate does. It needs no green copy.
  - a SHEET is one picture with several separate cut-outs on flat green, in a grid. Each cell becomes its own
    cut-out (../art/<name>.webp) with its own soft paper shadow (../art/<name>-shadow.webp), trimmed, edged and listed
    in the manifest (window.BodyCutouts), so the app can lift, glide and grow it.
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


def source(stem):
    """The raw picture in incoming/, whatever it was saved as (or None)."""
    for ext in ('.png', '.webp', '.jpg', '.jpeg'):
        if (INCOMING / (stem + ext)).exists():
            return INCOMING / (stem + ext)
    return None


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


def register(rgba, guide_mask, fill=(0, 0, 0, 0)):
    """Scale and move the painted picture so its outline sits on the guide's. Returns the moved picture."""
    params = line_up(rgba[..., 3] > 128, guide_mask)
    return move(rgba, params, guide_mask.shape, fill), params[0], params[3]


def line_up(mask, guide_mask):
    """How to scale and move a picture so its outline (mask) sits on the guide's: (scale, dx, dy, width difference)."""
    gx0, gy0, gx1, gy1 = bbox(guide_mask)
    ox0, oy0, ox1, oy1 = bbox(mask)
    s = (gy1 - gy0) / (oy1 - oy0)                     # match the height (the pose sets the width)
    sw = (gx1 - gx0) / (ox1 - ox0)
    return s, (gx0 + gx1) / 2 - ((ox0 + ox1) / 2) * s, gy0 - oy0 * s, abs(sw / s - 1)


def core_cols(mask):
    """The figure's middle: the columns of its head, body and legs, found from the feet (arms and hands left out)."""
    ys, xs = np.nonzero(mask)
    y0, y1 = ys.min(), ys.max() + 1
    low = mask[y1 - (y1 - y0) // 5:y1]                 # the bottom fifth: the legs and feet
    lx = np.nonzero(low.any(axis=0))[0]
    cx = (lx.min() + lx.max() + 1) / 2
    half = (lx.max() + 1 - lx.min()) / 2 * 1.15         # about the width of the hips
    return int(max(0, cx - half)), int(min(mask.shape[1], cx + half)), cx


def line_up_core(mask, guide_mask):
    """Like line_up, but by the head, body and legs only (a pose's arms can be anywhere)."""
    def core(m):
        c0, c1, cx = core_cols(m)
        band = np.zeros_like(m); band[:, c0:c1] = m[:, c0:c1]
        ys = np.nonzero(band.any(axis=1))[0]
        return ys.min(), ys.max() + 1, cx
    gy0, gy1, gcx = core(guide_mask)
    oy0, oy1, ocx = core(mask)
    s = (gy1 - gy0) / (oy1 - oy0)
    return s, gcx - ocx * s, gy0 - oy0 * s, 0.0


def core_fit(a, b):
    """Fit of two figures over the guide's middle columns only (the arms of a pose don't count)."""
    c0, c1, _ = core_cols(b)
    return fit(a[:, c0:c1], b[:, c0:c1])


def rough_figure(rgb, page):
    """The painted figure with its shadow, found from the cream page itself (skin and cloth are more colourful than the
    paper). Good enough for evening out the page and for lining a pose up; not for measuring an outline."""
    H, W = rgb.shape[:2]
    k = 4
    def tint(a):
        ref = np.array(Image.fromarray(a).resize((W // k, H // k), Image.BOX).filter(ImageFilter.MedianFilter(5))).astype(np.float32)
        edge = max(3, W // k // 40)
        ref /= np.median(np.concatenate([ref[:edge].reshape(-1, 3), ref[-edge:].reshape(-1, 3), ref[:, :edge].reshape(-1, 3), ref[:, -edge:].reshape(-1, 3)]), axis=0)
        return (ref.max(-1) - ref.min(-1)) / ref.max(-1) > 0.055
    def biggest(m):                                   # only the largest shape: no specks, no smudges in the corners
        m = np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))) > 0
        boxes = components(m, 1)
        if not boxes:
            raise ValueError('no figure found on the cream page')
        x0, y0, x1, y1 = max(boxes)[1]
        out = np.zeros_like(m); out[y0:y1, x0:x1] = m[y0:y1, x0:x1]
        return np.array(Image.fromarray((out * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR)) > 128
    m = biggest(tint(rgb))
    return biggest(tint(even_page(rgb, m, page)))     # once more with the page evened out


def line_up_pose(rgb, figure, ref_rgb, ref_figure):
    """Line a pose up with the finished standing plate it was copied from, by comparing the two pictures over the head,
    body and legs (no green copy needed). Returns (line-up, how alike the two are there, 0 to 1)."""
    s, dx, dy, _ = line_up_core(figure, ref_figure)
    c0, c1, _ = core_cols(ref_figure)
    H, W = ref_figure.shape
    k = 6
    def grey(a):
        g = np.array(Image.fromarray(a).convert('L').resize((W // k, H // k), Image.BOX)).astype(np.float32)
        return g
    want, where = grey(ref_rgb), np.array(Image.fromarray((ref_figure * 255).astype(np.uint8)).resize((W // k, H // k), Image.BOX)) > 128
    where[:, :c0 // k] = False; where[:, c1 // k:] = False
    b = want[where] - want[where].mean()
    pic = Image.fromarray(rgb).convert('L')
    def alike(p):                                     # correlation with the standing plate at this line-up
        s, dx, dy = p
        got = pic.transform((W // k, H // k), Image.AFFINE, (k / s, 0, -dx / s, 0, k / s, -dy / s), Image.BILINEAR)
        a = np.array(got, np.float32)[where]; a = a - a.mean()
        return float((a * b).sum() / (np.sqrt((a * a).sum() * (b * b).sum()) + 1e-6))
    best, score = (s, dx, dy), alike((s, dx, dy))
    cx, cy = W / 2, H / 2
    for step in (16, 8, 4, 2, 1):                     # small moves and stretches, finer and finer
        moved = True
        while moved:
            moved = False
            s, dx, dy = best
            tries = [(s, dx + step, dy), (s, dx - step, dy), (s, dx, dy + step), (s, dx, dy - step)]
            for f in (1 + step / 1600, 1 - step / 1600):   # stretch about the middle of the page
                tries.append((s * f, cx - (cx - dx) * f, cy - (cy - dy) * f))
            for t in tries:
                v = alike(t)
                if v > score + 1e-6:
                    best, score, moved = t, v, True
    return best + (0.0,), score


def move(rgba, params, shape, fill):
    s, cx, cy, _ = params
    H, W = shape
    im = Image.fromarray(rgba, 'RGBA')
    nw, nh = max(1, round(im.width * s)), max(1, round(im.height * s))
    im = im.resize((nw, nh), Image.LANCZOS)
    canvas = Image.new('RGBA', (W, H), fill)
    dx, dy = int(round(cx)), int(round(cy))
    sx0, sy0 = max(0, -dx), max(0, -dy)                 # the part of the moved picture that lands on the canvas
    sx1, sy1 = min(nw, W - dx), min(nh, H - dy)
    if sx1 > sx0 and sy1 > sy0:
        canvas.alpha_composite(im.crop((sx0, sy0, sx1, sy1)), (dx + sx0, dy + sy0))
    return np.array(canvas)


def even_page(rgb, figure, page):
    """Make the paper page one exact colour everywhere (Nano Banana's page changes colour and darkens at the corners),
    keeping the paper's own shadows. Works on the page round the figure, then applies the same correction to all of it."""
    h, w = figure.shape
    k = 8                                             # work at 1/8 size: the correction is very smooth
    small = np.array(Image.fromarray(rgb).resize((w // k, h // k), Image.BOX)).astype(np.float32)
    keep = np.array(Image.fromarray((~figure * 255).astype(np.uint8)).resize((w // k, h // k), Image.BOX)
                    .filter(ImageFilter.MinFilter(11))) > 250        # the open page only: well away from the figure and its shadow
    sigma = max(w, h) / k / 6
    r = max(1, int(sigma))
    def box(a, axis):                                 # a running mean of width 2r+1, edges held
        pad = [(0, 0)] * a.ndim; pad[axis] = (r + 1, r)
        c = np.cumsum(np.pad(a, pad, mode='edge'), axis=axis)
        hi = np.take(c, range(2 * r + 1, c.shape[axis]), axis=axis)
        lo = np.take(c, range(0, c.shape[axis] - 2 * r - 1), axis=axis)
        return (hi - lo) / (2 * r + 1)
    def blur(a):                                      # three box blurs make a smooth Gaussian-like blur
        a = a.astype(np.float64)
        for _ in range(3):
            a = box(box(a, 0), 1)
        return a.astype(np.float32)
    field = np.empty_like(small)
    wsum = blur(keep.astype(np.float32))
    for c in range(3):
        usual = np.median(small[..., c][keep]) if keep.any() else page[c]     # far from any open page: the page's usual colour
        field[..., c] = (blur(np.where(keep, small[..., c], 0).astype(np.float32)) + .01 * usual) / (wsum + .01)
    field = np.array(Image.fromarray(np.clip(field, 1, 255).astype(np.uint8)).resize((w, h), Image.BILINEAR), dtype=np.float32)
    out = rgb.astype(np.float32) * (np.array(page, np.float32) / np.maximum(field, 1))
    # (well away from the figure: worked out at 1/8 size, or it takes half a minute)
    far = np.array(Image.fromarray((~figure * 255).astype(np.uint8)).resize((w // k, h // k), Image.BOX)
                   .filter(ImageFilter.MinFilter(9)).resize((w, h), Image.NEAREST)) == 255
    if far.any():                                     # then match the open page exactly
        out *= np.array(page, np.float32) / np.median(out[far], axis=0)
    return np.clip(out, 0, 255).astype(np.uint8)


def clean_rim(rgba, px=2):
    """The last pixels of a cut-out are part paint, part green, and come out dark. They take the paint colour just
    inside them instead, so the paper edge meets clean paint."""
    solid = Image.fromarray(np.where(rgba[..., 3] > 200, 255, 0).astype(np.uint8))
    core = np.array(solid.filter(ImageFilter.MinFilter(2 * px + 1))) > 0
    soft = lambda a: np.array(Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(px)), np.float32)
    near = soft(core * 255.0)
    rim = ~core & (rgba[..., 3] > 0) & (near > 6)
    out = rgba.copy()
    for c in range(3):
        paint = soft(rgba[..., c] * core)
        out[..., c][rim] = np.clip(paint[rim] / near[rim] * 255, 0, 255).astype(np.uint8)
    return out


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
    man = json.loads(p.read_text(encoding='utf-8')) if p.exists() else {}
    for k in ('plates', 'pieces', 'poses', 'cutouts'):
        man.setdefault(k, {})
    return man


def write_manifest(man):
    ART.mkdir(exist_ok=True)
    (ART / 'manifest.json').write_text(json.dumps(man, indent=2, sort_keys=True) + '\n', encoding='utf-8')
    js = ('/* My Body: the painted art the app uses. WRITTEN BY art-brief/prepare.py: do not edit by hand.\n'
          '   plates fill a picture\'s whole frame; pieces sit on top at x, y, w, h (the picture\'s own units);\n'
          '   poses are other plates of the same view (the same figure, arms elsewhere); cutouts are the paper theatre\'s\n'
          '   loose pieces (props, swap pieces, organs to lift out), each with its own soft shadow. */\n'
          'window.BodyPlates = ' + json.dumps(man['plates'], indent=2, sort_keys=True) + ';\n'
          'window.BodyPieces = ' + json.dumps(man['pieces'], indent=2, sort_keys=True) + ';\n'
          'window.BodyPoses = ' + json.dumps(man.get('poses', {}), indent=2, sort_keys=True) + ';\n'
          'window.BodyCutouts = ' + json.dumps(man.get('cutouts', {}), indent=2, sort_keys=True) + ';\n')
    (ART / 'manifest.js').write_text(js, encoding='utf-8')


def to_canvas(arr, W, H, mode):
    h0, w0 = arr.shape[:2]
    if abs((w0 / h0) / (W / H) - 1) > 0.03:
        raise ValueError(f'canvas is {w0}x{h0}, but it must be the guide\'s shape, {W}x{H} ({W / H:.3f}). Ask for the same aspect ratio as the guide.')
    return np.array(Image.fromarray(arr, mode).resize((W, H), Image.LANCZOS)) if (w0, h0) != (W, H) else arr


def calm_page(img, figure, page, near=24, far=90):
    """Keep the paper's grain and shadows close round the figure, and let the open page settle into the plain,
    exact page colour further out, so the plate's edge never shows on the app's page."""
    a = np.array(img.convert('RGB')).astype(np.float32)
    hh, ww = figure.shape
    k = 4
    m = Image.fromarray((figure * 255).astype(np.uint8)).resize((ww // k, hh // k), Image.BOX)
    m = m.filter(ImageFilter.MaxFilter(2 * (near // k) + 1)).filter(ImageFilter.GaussianBlur((far - near) / k / 2))
    w = np.array(m.resize((ww, hh), Image.BILINEAR), np.float32) / 255
    w = np.clip(w * 2.2, 0, 1)
    yy, xx = np.mgrid[0:hh, 0:ww]                     # and the outermost pixels always end exactly on the page colour
    w *= np.clip(np.minimum.reduce([xx, yy, ww - 1 - xx, hh - 1 - yy]) / 10, 0, 1)
    w = w[..., None]
    return Image.fromarray((a * w + np.array(page, np.float32) * (1 - w)).clip(0, 255).astype(np.uint8))


def whole(figure, rgb, page):
    """The figure without holes: a part inside it that the key took for the page (a pink tongue) belongs to it. A real
    gap, where the page shows through, stays a gap."""
    m = Image.new('L', (figure.shape[1] + 2, figure.shape[0] + 2), 0)
    m.paste(Image.fromarray((figure * 255).astype(np.uint8)), (1, 1))
    ImageDraw.floodfill(m, (0, 0), 128)
    hole = np.array(m)[1:-1, 1:-1] == 0
    return figure | (hole & (np.abs(rgb.astype(np.int16) - np.array(page)).max(-1) > 40))


def prepare_page_plate(name, spec, page_src, green_src):
    """A plate painted on the cream paper page, with its real paper shadows. The green copy is only for measuring; a
    pose doesn't need one, because it is lined up with the finished standing plate it was copied from (editOf)."""
    notes = []
    W, H = spec['canvas']
    page = hex_rgb(SPEC['pageColour'])
    f = spec['frame']
    rgb = to_canvas(np.array(Image.open(page_src).convert('RGB')), W, H, 'RGB')
    guide = np.array(Image.open(HERE / spec['guide']).convert('RGB'))
    gmask = key_alpha(guide)[1] > 128
    core = spec.get('lineUp') == 'core'
    if green_src:
        green, _ = load_rgba(green_src)
        green = to_canvas(green, W, H, 'RGBA')
        figure = whole(green[..., 3] > 128, rgb, page)
        # the green copy must be the same picture
        a, b = rgb[figure].astype(np.int16), green[..., :3][figure].astype(np.int16)
        diff = np.abs(a - b).mean()
        if diff > 30:
            raise ValueError(f'{green_src.name} is not the same picture as {page_src.name} (they differ by {diff:.0f}). Make the green copy by only swapping the page for green.')
        params = (line_up_core if core else line_up)(figure, gmask)
        if params[3] > 0.06:
            notes.append(f'WARN the body is {params[3] * 100:.0f}% wider or narrower than the guide')
        rgb = even_page(rgb, figure, page)
        score = None
    else:
        standing = ART / f"{spec['editOf']}.webp"
        if not standing.exists():
            raise ValueError(f'the standing plate {standing.name} is not in ../art/ yet: prepare that one first')
        ref = Image.new('RGB', (W, H), page)
        ref.paste(Image.open(standing).convert('RGB'), (f['x'], f['y']))
        ref = np.array(ref)
        figure = rough_figure(rgb, page)
        rgb = even_page(rgb, figure, page)
        params, score = line_up_pose(rgb, figure, ref, rough_figure(ref, page))
    placed = move(np.dstack([rgb, np.full(figure.shape, 255, np.uint8)]), params, (H, W), page + (255,))
    pmask = move(np.dstack([rgb, figure.astype(np.uint8) * 255]), params, (H, W), (0, 0, 0, 0))[..., 3] > 128
    if score is None:
        score = (core_fit if core else fit)(pmask, gmask)
    review_sheet(name, guide, gmask, placed, f)
    if score < FIT_FAIL:
        what = 'head, body and legs' if core else 'outline'
        raise ValueError(f'the {what} only match the guide {score * 100:.0f}% (needs {FIT_FAIL * 100:.0f}%). Repaint keeping the guide\'s exact proportions and place' + (' (only the arms may move)' if core else ' and pose') + f'. See review/{name}.jpg')
    if score < FIT_WARN:
        notes.append(f'WARN the outline matches the guide {score * 100:.0f}%: check review/{name}.jpg')
    wide = spec.get('wide', 0)                         # a pose whose hand reaches past the frame: extra paper each side
    x0, x1 = f['x'] - wide, f['x'] + f['w'] + wide
    img = Image.fromarray(placed[..., :3]).crop((x0, f['y'], x1, f['y'] + f['h']))
    img = calm_page(img, pmask[f['y']:f['y'] + f['h'], x0:x1], page)
    if green_src:                                      # the figure's exact outline, for cut-parts.py
        (HERE / 'outlines').mkdir(exist_ok=True)
        Image.fromarray((pmask[f['y']:f['y'] + f['h'], x0:x1] * 255).astype(np.uint8)).convert('1').save(HERE / 'outlines' / f'{name}.png')
    out = ART / f'{name}.webp'
    ART.mkdir(exist_ok=True)
    kb = save_webp(img, out, PLATE_KB_WARN, PLATE_KB_FAIL, notes)
    v = hashlib.sha1(out.read_bytes()).hexdigest()[:8]
    man = read_manifest()
    entry = {'src': f'human-body/art/{name}.webp?v={v}', 'file': name, 'page': SPEC['pageColour']}
    if wide:
        entry['wide'] = round(wide / f['w'], 4)        # as a part of the frame's width
    if spec.get('pose'):                               # a pose of a view: the app swaps to it during a scene
        man.setdefault('poses', {}).setdefault(spec['view'], {})[spec['pose']] = entry
    else:
        man['plates'][spec['view']] = entry
    write_manifest(man)
    return score, kb, 'paper page', notes


def prepare(name, spec):
    if spec['kind'] == 'sheet':
        return prepare_sheet(name, spec)
    src, green_src = source(name), source(f'{name}-green')
    if not src:
        raise ValueError(f'no picture at {INCOMING / name}.png (or .webp, .jpg)')
    if spec['kind'] == 'plate' and (green_src or (spec.get('pose') and spec.get('editOf'))):
        return prepare_page_plate(name, spec, src, green_src)
    notes = []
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


def shadow_of(img):
    """A soft paper shadow from a cut-out's own shape: the app slides it further out when the piece lifts."""
    a = img.split()[3]
    m = max(img.size)
    pad, blur = max(8, round(m * .05)), max(3, m * .015)
    big = Image.new('L', (img.width + 2 * pad, img.height + 2 * pad), 0)
    big.paste(a, (pad, pad))
    big = big.filter(ImageFilter.GaussianBlur(blur)).point(lambda v: int(v * .42))
    sh = Image.new('RGBA', big.size, (60, 40, 22, 0))
    sh.putalpha(big)
    return sh, pad


def components(mask, k=4):
    """The separate shapes on a sheet (found on a 1/k copy, so it stays quick): their boxes in full pixels."""
    small = np.array(Image.fromarray((mask * 255).astype(np.uint8)).resize((mask.shape[1] // k, mask.shape[0] // k), Image.BOX)) > 40
    lab = np.zeros(small.shape, np.int32)
    boxes, n = [], 0
    for y, x in zip(*np.nonzero(small)):
        if lab[y, x]:
            continue
        n += 1
        stack, x0, y0, x1, y1, size = [(y, x)], x, y, x, y, 0
        lab[y, x] = n
        while stack:
            cy, cx = stack.pop(); size += 1
            x0, y0, x1, y1 = min(x0, cx), min(y0, cy), max(x1, cx), max(y1, cy)
            for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                if 0 <= ny < small.shape[0] and 0 <= nx < small.shape[1] and small[ny, nx] and not lab[ny, nx]:
                    lab[ny, nx] = n; stack.append((ny, nx))
        boxes.append((size, (x0 * k, y0 * k, (x1 + 1) * k, (y1 + 1) * k)))
    return boxes


def prepare_sheet(name, spec):
    """Cut a specimen sheet into its cut-outs: each grid cell holds one, named in spec['grid'] row by row."""
    notes = []
    src = source(name)
    if not src:
        raise ValueError(f'no picture at {INCOMING / name}.png (or .webp, .jpg)')
    rgba, bg = load_rgba(src)
    H, W = rgba.shape[:2]
    grid = spec['grid']                                  # rows of names ('' = an empty cell)
    rows, cols = len(grid), max(len(r) for r in grid)
    mask = rgba[..., 3] > 128
    found = {}
    for size, (x0, y0, x1, y1) in sorted(components(mask), reverse=True):
        if size * 16 < W * H * 0.0004:                   # crumbs
            continue
        r, c = min(rows - 1, int((y0 + y1) / 2 / H * rows)), min(cols - 1, int((x0 + x1) / 2 / W * cols))
        cell = grid[r][c] if c < len(grid[r]) else ''
        if not cell and size * 16 < W * H * 0.002:
            continue
        if not cell:
            notes.append(f'WARN a shape in row {r + 1}, column {c + 1}, where no cut-out is named: left out'); continue
        if cell in found:                                # a second shape in the same cell (a loose leaf, a stalk): join it in
            fx0, fy0, fx1, fy1 = found[cell]; found[cell] = (min(fx0, x0), min(fy0, y0), max(fx1, x1), max(fy1, y1))
        else:
            found[cell] = (x0, y0, x1, y1)
    want = [n for r in grid for n in r if n]
    missing = [n for n in want if n not in found]
    if missing:
        raise ValueError(f'no shape found for {", ".join(missing)}. Paint one cut-out in the middle of each cell of the {cols}x{rows} grid, well apart, on flat #00FF00.')
    man = read_manifest()
    cut = man.setdefault('cutouts', {})
    sizes = spec.get('sizes', {})
    # (edgePx on a sheet: less edge to add when the painting already has its own)
    edged = paper_edge(clean_rim(rgba), spec.get('edgePx', SPEC.get('edgePx', 6)), hex_rgb(SPEC.get('edgeColour', '#FAF7F0')))
    ART.mkdir(exist_ok=True)
    total = 0
    for n in want:
        x0, y0, x1, y1 = found[n]
        pad = 10
        box = (max(0, x0 - pad), max(0, y0 - pad), min(W, x1 + pad), min(H, y1 + pad))
        piece = Image.fromarray(edged, 'RGBA').crop(box)
        a = np.array(piece)[..., 3]
        piece = piece.crop(bbox(a > 8))                  # trim to the shape and its edge
        most = spec.get('maxPx', 900)                    # 900 is plenty for an iPad; a whole person is cut again at the joints
        if max(piece.size) > most:
            k = most / max(piece.size); piece = piece.resize((round(piece.width * k), round(piece.height * k)), Image.LANCZOS)
        sh, spad = shadow_of(piece)
        out, sout = ART / f'{n}.webp', ART / f'{n}-shadow.webp'
        kb = save_webp(piece, out, *((PLATE_KB_WARN, PLATE_KB_FAIL) if 'maxPx' in spec else (PIECE_KB_WARN, PIECE_KB_FAIL)), notes)
        sh.save(sout, 'WEBP', quality=70, method=6)
        total += kb
        v = hashlib.sha1(out.read_bytes()).hexdigest()[:8]
        sv = hashlib.sha1(sout.read_bytes()).hexdigest()[:8]
        cut[n] = {'file': n, 'sheet': name, 'src': f'human-body/art/{n}.webp?v={v}', 'shadow': f'human-body/art/{n}-shadow.webp?v={sv}',
                  'px': [piece.width, piece.height], 'shadowPad': spad, 'size': sizes.get(n)}
    write_manifest(man)
    # the review: the sheet with each cell's name and the box that was cut
    rev = Image.new('RGB', (W, H), (246, 242, 234)); rev.paste(Image.fromarray(edged, 'RGBA'), (0, 0), Image.fromarray(edged, 'RGBA'))
    d = ImageDraw.Draw(rev)
    for n in want:
        d.rectangle(found[n], outline=(0, 120, 255), width=4); d.text((found[n][0] + 6, found[n][1] + 6), n, fill=(0, 60, 160))
    k = 1400 / max(W, H); REVIEW.mkdir(exist_ok=True)
    rev.resize((int(W * k), int(H * k)), Image.LANCZOS).save(REVIEW / f'{name}.jpg', quality=78)
    return 1.0, total, bg, notes + [f'cut {len(want)}: ' + ', '.join(want)]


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
    for view, ps in man['poses'].items():
        for p in ps.values():
            listed.add(p['file'])
    pieces = all_pieces()
    for n, c in man['cutouts'].items():                  # a cut-out comes from a sheet in pieces.json, with its shadow
        if c.get('sheet') not in pieces:
            problems.append(f'{n}: its sheet {c.get("sheet")} is not in pieces.json')
        for f in (ART / f'{n}.webp', ART / f'{n}-shadow.webp'):
            if not f.exists():
                problems.append(f'{n}: {f.name} is missing')
        if (ART / f'{n}.webp').exists() and (ART / f'{n}.webp').stat().st_size / 1024 > PIECE_KB_FAIL:
            problems.append(f'{n}: over {PIECE_KB_FAIL} KB')
    cut_files = set(man['cutouts']) | {n + '-shadow' for n in man['cutouts']}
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
            want = (spec['frame']['w'] + 2 * spec.get('wide', 0), spec['frame']['h'])
            if (w, h) != want:
                problems.append(f'{name}: {w}x{h}, should be {want[0]}x{want[1]}: run prepare.py {name} again')
    for f in ART.glob('*'):
        if f.suffix == '.webp' and f.stem not in listed and f.stem not in cut_files:
            problems.append(f'{f.name}: in art/ but not in the manifest')
        if f.name not in ('parts', 'person', 'face') and f.suffix not in ('.webp', '.js', '.json'):   # made by cut-parts.py, cut-person.py, cut-face.py
            problems.append(f'{f.name}: only .webp pictures and the manifest belong in art/')
    total = sum(f.stat().st_size for f in ART.glob('*.webp')) / 1024
    print(f'{len(listed)} pictures and {len(man["cutouts"])} cut-outs, {total:.0f} KB in all')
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

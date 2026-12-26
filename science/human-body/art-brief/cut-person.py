"""Cuts a painted person into the pieces that person.js moves: head, body, and for each side upper arm, lower arm, hand, upper leg,
lower leg and foot. Writes art/person/ and person-art.js. Run it again after changing a joint or when a new picture comes:

    python3 science/human-body/art-brief/cut-person.py [name ...]

A person needs a picture that stands straight and faces us, arms away from the body, and the numbers below, in its own pixels,
for the side on the LEFT of the picture (the person's own right). The other side is the mirror image round `mid`.
  joints   the middle of each joint. Both pieces get the same round end there, so a joint can turn and nothing opens
  gap      a line from the armpit down between the arm and the body
  crotch   where the legs part
  hem      a T-shirt over the shorts: the legs then go under the body, and no shirt turns with them
Every piece is three pictures: itself, `-edge` (the cut paper edge and its shadow, shown only while the joint is bent, so a person
standing still is the painting again) and `-shade` (its soft shadow on the page)."""
import hashlib, json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

HERE = Path(__file__).resolve().parent; HB = HERE.parent; OUT = HB / 'art' / 'person'
ADULT = dict(mid=477, joints=dict(neck=(477, 340), shoulder=(283, 460), elbow=(228, 745), wrist=(163, 1000), hip=(374, 1004), knee=(371, 1425), ankle=(377, 1850)),
             gap=[(283, 460), (286, 530), (300, 630), (298, 760), (262, 900), (236, 1000), (218, 1240)], crotch=1145, box=(40, 8, 420, 900))
# The three layers of the grown-up are painted in the same frame, so they are cut with the same numbers (of: whose edges and shadows it uses).
PEOPLE = {
    'body': dict(ADULT, src='body-front-clothed.webp', guide='body-front-v2.png'),
    'bones': dict(ADULT, src='skeleton.webp', of='body', guide='body-front-v2.png'),
    'muscles': dict(ADULT, src='muscles-front.webp', of='body', guide='body-front-v2.png'),
    # the same person at other ages (ChatGPT, 26 Dec 2026)
    'child': dict(src='person-child.webp', mid=313, joints=dict(neck=(313, 262), shoulder=(157, 347), elbow=(125, 560), wrist=(84, 706), hip=(237, 760), knee=(232, 1010), ankle=(212, 1280)),
                  gap=[(157, 347), (191, 420), (193, 480), (180, 560), (150, 650), (130, 720), (120, 870)], crotch=800, hem=690, box=(0, 0, 189, 420)),
    'baby': dict(src='person-baby.webp', mid=433, joints=dict(neck=(433, 380), shoulder=(290, 440), elbow=(195, 580), wrist=(118, 668), hip=(330, 850), knee=(265, 1010), ankle=(235, 1245)),
                 gap=[(290, 440), (276, 500), (268, 560), (262, 640), (250, 720), (200, 780), (165, 850)], crotch=960, hem=755, box=(0, 0, 260.1, 420)),
    'older': dict(src='person-older.webp', mid=327, joints=dict(neck=(327, 262), shoulder=(166, 350), elbow=(134, 560), wrist=(84, 712), hip=(247, 760), knee=(240, 1005), ankle=(228, 1280)),
                  gap=[(166, 350), (197, 430), (195, 500), (182, 570), (150, 660), (130, 720), (120, 870)], crotch=800, hem=690, box=(0, 0, 196.5, 420)),
    # the ages in between, for growing up (grow.js): the same pose and joints
    'toddler': dict(src='person-toddler.webp', mid=374, joints=dict(neck=(374, 405), shoulder=(212, 480), elbow=(155, 630), wrist=(98, 768), hip=(270, 870), knee=(268, 1090), ankle=(250, 1290)),
                    gap=[(212, 480), (236, 530), (236, 600), (215, 660), (180, 740), (150, 790), (145, 930)], crotch=935, hem=810, box=(0, 0, 224.4, 420)),
    'teen': dict(src='person-teenager.webp', mid=289, joints=dict(neck=(289, 240), shoulder=(140, 320), elbow=(122, 530), wrist=(78, 690), hip=(218, 745), knee=(212, 980), ankle=(196, 1270)),
                 gap=[(140, 320), (178, 400), (180, 440), (165, 520), (130, 620), (108, 700), (100, 860)], crotch=765, hem=655, box=(0, 0, 173.4, 420)),
    'grown': dict(src='person-adult.webp', mid=318, joints=dict(neck=(318, 225), shoulder=(155, 320), elbow=(130, 520), wrist=(85, 690), hip=(240, 745), knee=(233, 980), ankle=(217, 1270)),
                  gap=[(155, 320), (193, 390), (193, 440), (172, 530), (135, 620), (115, 700), (112, 860)], crotch=770, hem=660, box=(0, 0, 192.3, 420)),
}
ARM, LEG = ('upperArm', 'lowerArm', 'hand'), ('upperLeg', 'lowerLeg', 'foot')
CHAIN = dict(upperArm=('shoulder', 'elbow'), lowerArm=('elbow', 'wrist'), hand=('wrist', None), upperLeg=('hip', 'knee'), lowerLeg=('knee', 'ankle'), foot=('ankle', None))
EDGE, SHADOW = (252, 248, 240), (58, 40, 20)


def matte(c):
    """The picture and a clean outline of the person (True inside)."""
    im = Image.open(HB / 'art' / c['src'])
    if c.get('guide'):
        g = Image.open(HERE / 'guides' / c['guide']).convert('RGB').crop((386, 530, 386 + im.width, 530 + im.height))
        a = np.asarray(g).astype(int)
        m = ~((a[..., 1] > 200) & (a[..., 0] < 90) & (a[..., 2] < 90))
        m = np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MinFilter(5))) > 128
        if c.get('of'):   # no shorts: the page beside the hips is taken away (paper and bone are yellower than the page)
            p = np.asarray(im.convert('RGB').filter(ImageFilter.GaussianBlur(1.5))).astype(int)
            f = Image.fromarray(np.where(m & (p[..., 0] - p[..., 2] > 31), 255, 0).astype('uint8')); f = ImageOps.expand(f, 2, 0)
            ImageDraw.floodfill(f, (0, 0), 90)
            m = np.asarray(ImageOps.crop(f, 2).point(lambda v: 0 if v == 90 else 255).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))) > 128
        return im.convert('RGB'), m
    im = im.convert('RGBA')
    a = im.getchannel('A').filter(ImageFilter.GaussianBlur(1.6))
    m = np.asarray(a) > 212
    m &= ~((np.asarray(im.convert('RGB')).min(-1) > 205) & (np.arange(im.height)[:, None] > c['joints']['neck'][1]))   # scraps of white page beside the clothes
    # the colour of the edge comes from a little further in, so no pale or green rim is cut out with it
    rgb = im.convert('RGB'); solid = np.asarray(im.getchannel('A').filter(ImageFilter.MinFilter(7))) > 200
    px, w = np.asarray(rgb).astype('float32') * solid[..., None], solid.astype('float32')
    blur = lambda x: np.asarray(Image.fromarray(x.clip(0, 255).astype('uint8')).filter(ImageFilter.BoxBlur(6))).astype('float32')
    near = np.stack([blur(px[..., i]) for i in range(3)], -1) / np.maximum(blur(w * 255) / 255, .02)[..., None]
    return Image.fromarray(np.where(solid[..., None], np.asarray(rgb), near.clip(0, 255)).astype('uint8')), m


def cut(name):
    c = PEOPLE[name]; k = c.get('scale', 1); img, M = matte(c); H, W = M.shape
    pt = lambda p: np.array(p, float) * k
    J = {j: pt(p) for j, p in c['joints'].items()}; mid = c['mid'] * k
    yy, xx = np.mgrid[:H, :W]
    disc = lambda p, r: (xx - p[0]) ** 2 + (yy - p[1]) ** 2 <= r * r
    # the biggest round end that stays inside the person
    ey, ex = np.nonzero(M & ~(np.asarray(Image.fromarray((M * 255).astype('uint8')).filter(ImageFilter.MinFilter(3))) > 128))
    R = {j: float(np.sqrt(((ex - p[0]) ** 2 + (ey - p[1]) ** 2).min())) - 1 for j, p in J.items()}
    def past(j, n):   # further along the limb than joint j, square to it
        d = J[n] - J[j] if n else J[j] - J[{'wrist': 'elbow', 'ankle': 'knee'}[j]]
        if not n and j == 'ankle': d = np.array([0., 1.])
        return (xx - J[j][0]) * d[0] + (yy - J[j][1]) * d[1] > 0
    def left_of(line):
        p = np.zeros((H, W), 'uint8'); im = Image.fromarray(p); q = [tuple(pt(a)) for a in line]
        ImageDraw.Draw(im).polygon([(0, q[0][1])] + q + [(0, q[-1][1])], fill=1); return np.asarray(im) > 0
    arm = (left_of(c['gap']) | disc(J['shoulder'], R['shoulder'])) & (xx < mid)
    leg = (yy > J['hip'][1]) & (xx < mid) & ~arm
    crotch = M & (yy > J['hip'][1] - 2) & (yy < c['crotch'] * k) & (np.abs(xx - mid) < (mid - J['hip'][0]) * (1 - (yy - J['hip'][1]) / (c['crotch'] * k - J['hip'][1])))
    side = dict(
        upperArm=arm & ~past('elbow', 'wrist') | disc(J['elbow'], R['elbow']),
        lowerArm=arm & past('elbow', 'wrist') & ~past('wrist', None) | disc(J['elbow'], R['elbow']) | disc(J['wrist'], R['wrist']),
        hand=arm & past('wrist', None) | disc(J['wrist'], R['wrist']),
        upperLeg=leg & ~past('knee', 'ankle') | disc(J['hip'], R['hip']) | disc(J['knee'], R['knee']),
        lowerLeg=leg & past('knee', 'ankle') & ~past('ankle', None) | disc(J['knee'], R['knee']) | disc(J['ankle'], R['ankle']),
        foot=leg & past('ankle', None) | disc(J['ankle'], R['ankle']))
    flip = lambda a: np.roll(a[:, ::-1], int(round(2 * mid)) - W + 1, axis=1)
    neck = J['neck']
    head = M & ((yy < neck[1]) & (np.abs(xx - neck[0]) < (R['neck'] + 2) * (1 + 9 * (yy < neck[1] - R['neck'] * .55)))) | disc(neck, R['neck']) & M
    if c.get('hem'): leg_all = leg & (yy > c['hem'] * k)
    else: leg_all = leg
    body = M & ~(arm | flip(arm) | leg_all | flip(leg_all)) & ~(head & ~disc(neck, R['neck'])) | crotch
    for j in ('shoulder',) + (() if c.get('hem') else ('hip',)): body |= (disc(J[j], R[j]) | flip(disc(J[j], R[j]))) & M
    mirror = lambda p: np.array([2 * mid - p[0], p[1]])
    parts = {'body': (body, None), 'head': (head, neck)}
    for n, m in side.items():
        a = J[CHAIN[n][0]]
        parts[n + 'R'] = (m & M, a); parts[n + 'L'] = (flip(m) & M, mirror(a))
    return dict(box=c['box'], under=bool(c.get('hem')), **write(name, c, parts, np.asarray(img), M, k))


def biggest(m, s=8):
    """The piece without its crumbs: only the biggest patch of m stays (found on a small copy)."""
    H, W = m.shape; small = m[:H // s * s, :W // s * s].reshape(H // s, s, W // s, s).any(axis=(1, 3)); left = small.copy(); best = []
    while left.any():
        todo = [tuple(int(v[0]) for v in np.nonzero(left))]; left[todo[0]] = False; patch = []
        while todo:
            y, x = todo.pop(); patch.append((y, x))
            for q in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= q[0] < left.shape[0] and 0 <= q[1] < left.shape[1] and left[q]: left[q] = False; todo.append(q)
        if len(patch) > len(best): best = patch
    keep = np.zeros_like(small); keep[tuple(np.array(best).T)] = True
    return m & np.pad(keep.repeat(s, 0).repeat(s, 1), ((0, H % s), (0, W % s)), mode='edge')


def write(name, c, parts, px, M, k=1):
    """The pictures of each piece, and where it is. parts: { piece: (its shape, its joint) }, in the pixels of px; M: the whole outline."""
    H, W = M.shape
    unit = c['box'][2] / W; bx, by = c['box'][:2]; data = {}
    L = lambda a: Image.fromarray((a * 255).clip(0, 255).astype('uint8'))
    for n, (m, at) in parts.items():
        # two pixels over the cut, so no hair line shows between two pieces that stand still
        grown = np.asarray(L(m).filter(ImageFilter.MaxFilter(5))) > 128
        whole = biggest(grown & M)
        # (only its own corner of the picture from here on: much quicker)
        ys, xs = np.nonzero(whole); pad = 26
        x0, x1, y0, y1 = max(0, xs.min() - pad), min(W, xs.max() + pad), max(0, ys.min() - pad), min(H, ys.max() + pad)
        full, here = whole[y0:y1, x0:x1], M[y0:y1, x0:x1]
        colour = px
        if c.get('hem') and n.startswith('upperLeg'):   # shorts instead of shirt above the hem
            h = int((c['hem'] + 3) * k); colour = px.copy(); top = colour[:h]; src = np.minimum(2 * h - np.arange(h), H - 1); colour[:h] = px[src]
        alpha = L(full).filter(ImageFilter.GaussianBlur(.9 if k == 1 else 1.4))
        im = Image.fromarray(colour[y0:y1, x0:x1]); im.putalpha(alpha)
        inside = np.asarray(L(full).filter(ImageFilter.GaussianBlur(1.2 * max(1, W / 900)))).astype('float32') / 255
        # the cut edge: where this piece ends but the person goes on
        cutline = np.asarray(L((~full) & np.asarray(L(here).filter(ImageFilter.MinFilter(3))).astype(bool)).filter(ImageFilter.MaxFilter(7 if W > 900 else 5))).astype('float32') / 255
        rim = np.asarray(L(full & (cutline > .5)).filter(ImageFilter.GaussianBlur(1))).astype('float32') / 255
        soft = np.asarray(Image.fromarray(np.roll((full * 255).astype('uint8'), (5, 3), (0, 1))).filter(ImageFilter.GaussianBlur(7))).astype('float32') / 255
        near = np.asarray(L(full & (cutline > .5)).filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.GaussianBlur(6))).astype('float32') / 255
        sh = soft * (1 - inside) * near * .5
        rim = rim * .8
        e = np.zeros(full.shape + (4,), 'float32'); al = rim + sh * (1 - rim)
        for i in range(3): e[..., i] = (EDGE[i] * rim + SHADOW[i] * sh * (1 - rim)) / np.maximum(al, .001)
        e[..., 3] = al * 255
        shade = Image.new('L', (x1 - x0 + 80, y1 - y0 + 80)); shade.paste(L(full), (40, 40)); shade = shade.resize((max(1, shade.width // 4), max(1, shade.height // 4)), Image.BOX).filter(ImageFilter.GaussianBlur(3.2))
        s = Image.new('RGBA', shade.size, SHADOW + (0,)); s.putalpha(shade.point(lambda v: int(v * .28)))
        files = {'src': (im, 88)}
        if not c.get('of'): files['shade'] = (s, 60)
        if at is not None and not c.get('of'): files['edge'] = (Image.fromarray(e.clip(0, 255).astype('uint8')), 70)
        d = data[n] = dict(x=round(bx + x0 * unit, 2), y=round(by + y0 * unit, 2), w=round((x1 - x0) * unit, 2), h=round((y1 - y0) * unit, 2))
        if at is not None: d['at'] = [round(bx + at[0] * unit, 2), round(by + at[1] * unit, 2)]
        for key, (pic, q) in files.items():
            f = OUT / f"{name}-{n}{'' if key == 'src' else '-' + key}.webp"
            pic.save(f, quality=q, method=6)
            d[key] = f'human-body/art/person/{f.name}?v=' + hashlib.md5(f.read_bytes()).hexdigest()[:8]
    return dict(pad=round(40 * unit, 2), parts=data)


# The grown-up from the side, facing right (sheet-side: five loose pieces, each painted at its own size). [scale, x, y] puts a piece on
# the page, in units; the joints are in the pixels of the piece. The far arm and leg are the same pictures, a little darker (person.js).
SIDE = dict(box=(0, 0, 420, 900), per=1.75, pieces=dict(
    head=dict(src='side-head.webp', at=(.475, 157, 8), joints=[(108, 385)]),
    body=dict(src='side-body.webp', at=(.47, 149, 150), joints=[]),
    arm=dict(src='side-arm.webp', at=(.455, 166, 188), joints=[(72, 62), (52, 345), (52, 608)], names=ARM),
    leg=dict(src='side-leg.webp', at=(.565, 153, 393), joints=[(98, 105), (92, 440), (60, 808)], names=LEG)))


def cut_side():
    k = SIDE['per']; W, H = int(SIDE['box'][2] * k), int(SIDE['box'][3] * k); out = dict(box=SIDE['box'], side=True, under=False, pad=0, parts={})
    yy, xx = np.mgrid[:H, :W]
    for part, c in SIDE['pieces'].items():
        s, x, y = c['at']; im = Image.open(HB / 'art' / c['src']).convert('RGBA')
        if part == 'leg':   # the bare round end above the waistband becomes shorts, so a lifted leg shows no skin there
            q = np.asarray(im).copy(); n = 104; q[:n, :, :3] = q[2 * n - np.arange(n), :, :3]; im = Image.fromarray(q)
        im = im.resize((round(im.width * s * k), round(im.height * s * k)), Image.LANCZOS)
        page = Image.new('RGBA', (W, H)); page.paste(im, (round(x * k), round(y * k)))
        M = np.asarray(page.getchannel('A')) > 128; J = [np.array([(x + p[0] * s) * k, (y + p[1] * s) * k]) for p in c['joints']]
        ey, ex = np.nonzero(M & ~(np.asarray(Image.fromarray((M * 255).astype('uint8')).filter(ImageFilter.MinFilter(3))) > 128))
        R = [float(np.sqrt(((ex - p[0]) ** 2 + (ey - p[1]) ** 2).min())) - 1 for p in J]
        disc = lambda i: (xx - J[i][0]) ** 2 + (yy - J[i][1]) ** 2 <= R[i] ** 2
        if 'names' in c:
            u, l, e = c['names']; a, b = yy > J[1][1], yy > J[2][1]
            parts = {u: ((~a | disc(1)) & M, J[0]), l: ((a & ~b | disc(1) | disc(2)) & M, J[1]), e: ((b | disc(2)) & M, J[2])}
        else: parts = {part: (M, J[0] if J else None)}
        w = write('side', dict(box=SIDE['box']), parts, np.asarray(page.convert('RGB')), M); out['pad'] = w['pad']; out['parts'].update(w['parts'])
    return out


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    f = HB / 'person-art.js'; head = '/* Made by art-brief/cut-person.py: do not change by hand. */\nwindow.BodyPersonArt = '
    have = json.loads(f.read_text()[len(head):-2]) if f.exists() else {}
    for n in sys.argv[1:] or [*PEOPLE, 'side']: have[n] = cut_side() if n == 'side' else cut(n); print(n, 'cut')
    f.write_text(head + json.dumps(have, separators=(',', ':')) + ';\n')

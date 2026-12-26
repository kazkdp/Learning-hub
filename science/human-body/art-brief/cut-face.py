"""Makes the faces that face.js moves: eyelids that close, a mouth that opens, a nose and ears that can be found, hair to brush. Writes
art/face/ and face-art.js. Run it again after changing a number or when a new picture comes:

    python3 science/human-body/art-brief/cut-face.py

The numbers are in the pixels of each picture: eyes (middle of each, half as wide, how far up and down), mouth (the middle of the line
between the lips, half as wide, how low the bottom lip ends), chin (its lowest point), nose and ears (middle, size), hair (its outline).
The grown-up also gets a tongue (out of head-tongue.webp), and two looks: a smile and a sour face. A look is the same painting with its skin
pulled a little (LOOKS: where, how far, over what width), laid over the face with soft edges.
The jaw is one soft-edged piece: everything below the line between the lips. It moves down over the neck, and the open mouth shows above it."""
import hashlib, json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent; HB = HERE.parent; OUT = HB / 'art' / 'face'
FACES = {
    'me': dict(src='face.webp', page=True, box=(186, 22, 128, 150), eyes=[(331, 473), (627, 473)], eye=(66, 36, 38), mouth=(481, 762, 124, 814), chin=962, nose=(481, 625, 100, 105), ears=[(80, 520, 60, 125), (888, 520, 60, 125)]),
    'kid': dict(src='head-child.webp', eyes=[(138, 190), (236.5, 190)], eye=(23, 13, 12), mouth=(184, 273, 41, 289), chin=332, nose=(184, 235, 34, 34), ears=[(71, 224, 22, 42), (299, 224, 22, 42)],
                hair=[(48, 200), (38, 150), (45, 80), (90, 24), (170, 2), (250, 18), (300, 60), (322, 120), (318, 185), (285, 190), (272, 130), (240, 92), (190, 100), (150, 125), (95, 130), (82, 190)]),
    'babe': dict(src='head-baby.webp', eyes=[(131, 206), (236.5, 206)], eye=(27, 16, 14), mouth=(185, 295, 43, 312), chin=357, nose=(185, 250, 34, 32), ears=[(54, 252, 22, 45), (314, 252, 22, 45)],
                 hair=[(28, 200), (30, 120), (60, 50), (130, 10), (190, 2), (260, 30), (320, 90), (338, 160), (330, 205), (305, 190), (300, 130), (262, 78), (200, 62), (140, 95), (75, 100), (60, 190)]),
    'elder': dict(src='head-older.webp', eyes=[(157, 186), (243.5, 186)], eye=(20, 9, 11), mouth=(202, 269, 45, 281), chin=333, nose=(201, 232, 34, 34), ears=[(87, 236, 21, 42), (311, 236, 21, 42)],
                  hair=[(52, 190), (50, 130), (70, 60), (120, 16), (190, 2), (270, 30), (320, 80), (340, 150), (330, 200), (308, 200), (296, 120), (262, 68), (200, 74), (150, 98), (100, 110), (90, 180)]),
}

# where the skin is pulled, in pixels of the face: (x, y, how far across, how far down, how wide)
TONGUE = [(166, 262), (780, 262), (776, 420), (742, 620), (690, 760), (640, 830), (570, 876), (480, 890), (390, 876), (320, 826), (262, 750), (208, 600), (176, 430)]   # its outline in head-tongue.webp: tenths of a pixel, from (140, 240)
LOOKS = {
    'smile': [(357, 762, -20, -34, 62), (605, 762, 20, -34, 62), (481, 790, 0, 8, 60), (300, 690, -4, -16, 70), (662, 690, 4, -16, 70)],
    'sour': [(357, 762, 44, 6, 66), (605, 762, -44, 6, 66), (481, 740, 0, -10, 50), (330, 400, 16, 26, 74), (630, 400, -16, 26, 74), (420, 400, 18, 16, 50), (545, 400, -18, 16, 50), (320, 560, 6, -20, 70), (642, 560, -6, -20, 70)],
}


def pulled(im, pulls):
    a = np.asarray(im).astype('float32'); H, W = a.shape[:2]; y, x = np.mgrid[0:H, 0:W].astype('float32'); sx, sy = x.copy(), y.copy()
    for cx, cy, dx, dy, r in pulls:
        k = np.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * r * r)); sx -= dx * k; sy -= dy * k
    x0, y0 = np.clip(sx, 0, W - 2).astype(int), np.clip(sy, 0, H - 2).astype(int); u, v = (np.clip(sx, 0, W - 1) - x0)[..., None], (np.clip(sy, 0, H - 1) - y0)[..., None]
    out = (a[y0, x0] * (1 - u) + a[y0, x0 + 1] * u) * (1 - v) + (a[y0 + 1, x0] * (1 - u) + a[y0 + 1, x0 + 1] * u) * v
    return Image.fromarray(out.clip(0, 255).astype('uint8'), 'RGBA')


def tongue():
    """The tongue on its own: the pink below the top lip, down to its tip."""
    im = Image.open(HB / 'art/head-tongue.webp').convert('RGBA').crop((140, 240, 230, 340)).resize((360, 400), Image.LANCZOS)
    m = Image.new('L', (1440, 1600)); ImageDraw.Draw(m).polygon([(x * 1.6, y * 1.6) for x, y in TONGUE], fill=255)
    a = np.asarray(im).astype('float32') * [.97, .93, 1.08, 1]; im = Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')   # as pink as the lips
    im.putalpha(m.filter(ImageFilter.GaussianBlur(5)).resize(im.size, Image.LANCZOS)); return im.crop((64, 102, 314, 360))


def clean(im):
    """Thin hair keeps some green from the background it was painted on: it takes the brown beside it instead."""
    a = np.asarray(im).astype('float32').copy(); al = Image.fromarray(a[..., 3].astype('uint8'))
    rim = np.asarray(al.filter(ImageFilter.MinFilter(11))) < 200
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; hair = rim & (np.arange(im.height)[:, None] < im.height * .7)
    a[..., 1] = np.where(hair, np.minimum(g, r * .84 + b * .1), g)
    a[..., 3] = np.where(rim & (g > r + 14), a[..., 3] * .4, a[..., 3])
    return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')


def soft(size, draw, blur):
    m = Image.new('L', size); draw(ImageDraw.Draw(m)); return m.filter(ImageFilter.GaussianBlur(blur))


def cut(name, c):
    im = Image.open(HB / 'art' / c['src']).convert('RGBA'); W, H = im.size
    if not c.get('page'): im = clean(im)
    k = c['box'][2] / W if c.get('box') else 1 / 3; bx, by = c['box'][:2] if c.get('box') else (0, 0)
    P = lambda x, y: [round(bx + x * k, 2), round(by + y * k, 2)]; U = lambda v: round(v * k, 2)
    out = dict(box=list(c.get('box') or (0, 0, round(W * k, 2), round(H * k, 2))), parts={})

    def save(part, pic, x=0, y=0, q=86):
        f = OUT / f'{name}-{part}.webp'; pic.save(f, quality=q, method=6); (px, py) = P(x, y)
        out['parts'][part] = dict(src=f'human-body/art/face/{f.name}?v=' + hashlib.md5(f.read_bytes()).hexdigest()[:8], x=px, y=py, w=U(pic.width), h=U(pic.height))

    def piece(part, box, mask, pic=None):
        x0, y0, x1, y1 = [int(v) for v in (max(0, box[0]), max(0, box[1]), min(W, box[2]), min(H, box[3]))]
        q = (pic or im).copy(); q.putalpha(Image.fromarray(np.minimum(np.asarray(q.getchannel('A')), np.asarray(mask)))); save(part, q.crop((x0, y0, x1, y1)), x0, y0)
    save('base', im, q=90)
    u = W / 360
    cx, my, hw, lip = c['mouth']; chin = c['chin']; rx = hw * 1.75
    # the jaw: half an oval from the line between the lips to the chin, its sides melting into the cheeks
    jaw = soft((W, H), lambda d: d.chord([cx - rx, my - (chin - my) - 3 * u, cx + rx, chin + 3 * u], 0, 180, fill=255), 1.2 * u)
    side = np.clip((rx - np.abs(np.arange(W) - cx)) / (rx * .42), 0, 1)[None, :]; low = np.clip((np.arange(H) - my) / (chin - my), 0, 1)[:, None]
    m = np.asarray(jaw).astype('float32') * np.clip(side + low * .35, 0, 1) * (np.arange(H)[:, None] >= my)
    piece('jaw', (cx - rx - 9 * u, my, cx + rx + 9 * u, chin + 9 * u), Image.fromarray(m.astype('uint8')))
    # skin where the bottom lip was, for behind the open mouth
    a = np.asarray(im).astype('float32').copy(); y0, y1 = int(my - 1), int(lip + 9 * u); x0, x1 = int(cx - hw * 1.2), int(cx + hw * 1.2)
    below = a[y1:int(y1 + 6 * u), x0:x1].mean(0); a[y0:y1, x0:x1] = np.asarray(Image.fromarray(np.repeat(below[None], y1 - y0, 0).clip(0, 255).astype('uint8'), 'RGBA').filter(ImageFilter.GaussianBlur(5 * u))).astype('float32')
    piece('skin', (x0 - 5, y0 - 3, x1 + 5, y1 + 8), soft((W, H), lambda d: d.chord([cx - hw * 1.08, my - (lip - my) - 6 * u, cx + hw * 1.08, lip + 6 * u], 0, 180, fill=255), 2 * u), Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA'))
    for part, (x, y, w, h) in [('nose', c['nose']), ('earR', c['ears'][0]), ('earL', c['ears'][1])]:
        piece(part, (x - w * 1.3, y - h * 1.3, x + w * 1.3, y + h * 1.3), soft((W, H), lambda d: d.ellipse([x - w, y - h, x + w, y + h], fill=255), 5 * u))
        out['parts'][part]['at'] = P(x, y); out['parts'][part]['r'] = [U(w), U(h)]
    ew, up, dn = c['eye']; rgb = np.asarray(im.convert('RGB').filter(ImageFilter.GaussianBlur(2 * u)))
    tone = lambda x, y: '#%02x%02x%02x' % tuple(int(v) for v in rgb[int(y), int(x)])
    mix = lambda p, q: '#' + ''.join('%02x' % round(int(p[i:i + 2], 16) * .35 + int(q[i:i + 2], 16) * .65) for i in (1, 3, 5))   # (the skin just above an eye is in shadow)
    out['eyes'] = [dict(at=P(x, y), w=U(ew), up=U(up), down=U(dn), lid=mix(tone(x, y - up - 6 * u), tone(x, y + dn + 6 * u)), low=tone(x, y + dn + 6 * u)) for x, y in c['eyes']]
    out['mouth'] = dict(at=P(cx, my), w=U(hw), lip=U(lip - my), chin=P(cx, chin))
    if name == 'me':
        for look, pulls in LOOKS.items():
            piece(look, (190, 300, 772, 960), soft((W, H), lambda d: d.rounded_rectangle([225, 330, 737, 925] if look == 'sour' else [225, 560, 737, 925], 150, fill=255), 9 * u), pulled(im, pulls))
        t = tongue(); t.save(OUT / 'me-tongue.webp', quality=90, method=6)
        out['tongue'] = dict(src='human-body/art/face/me-tongue.webp?v=' + hashlib.md5((OUT / 'me-tongue.webp').read_bytes()).hexdigest()[:8], w=U(hw * 1.02), h=U(hw * 1.02 * t.height / t.width))
    if c.get('hair'): out['hair'] = [P(x, y) for x, y in c['hair']]
    if name == 'kid':   # the messy head, moved and sized so that its eyes are exactly on these eyes
        q = clean(Image.open(HB / 'art/head-child-messy.webp').convert('RGBA')); e = [(136.5, 205), (228, 205)]; s = (c['eyes'][1][0] - c['eyes'][0][0]) / (e[1][0] - e[0][0]); pad = 30
        page = Image.new('RGBA', (W + 2 * pad, H + 2 * pad)); q = q.resize((round(q.width * s), round(q.height * s)), Image.LANCZOS)
        page.paste(q, (round(c['eyes'][0][0] - e[0][0] * s) + pad, round(c['eyes'][0][1] - e[0][1] * s) + pad))
        save('messy', page, -pad, -pad, 90)
    return out


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    data = {n: cut(n, c) for n, c in FACES.items()}
    (HB / 'face-art.js').write_text('/* Made by art-brief/cut-face.py: do not change by hand. */\nwindow.BodyFaceArt = ' + json.dumps(data, separators=(',', ':')) + ';\n')
    print('faces', list(data))

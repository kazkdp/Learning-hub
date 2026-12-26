"""Cuts the big hand and the big foot into the pieces that close.js moves: the hand and the wrist it bends on (both sides), and the leg,
the foot and the toes. Writes art/close/ and close-art.js. Run it again after changing a number or when a new picture comes:

    python3 science/human-body/art-brief/cut-close.py

The numbers are in the units of the picture's own view (body-art.js: hand, palm, foot), so taps and labels fit the pieces. A piece is
( its outline, its joint, how round its end is there ); two pieces share a joint, so nothing opens when it bends."""
import hashlib, json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent; HB = HERE.parent; OUT = HB / 'art' / 'close'
FAR = 2000
HAND = {'arm': ([(-FAR, 418), (FAR, 418), (FAR, FAR), (-FAR, FAR)], (210, 418), 58), 'hand': ([(-FAR, -FAR), (FAR, -FAR), (FAR, 418), (-FAR, 418)], (210, 418), 40)}
VIEWS = {
    'back': dict(src='hand-back.webp', box=(40, 30, 340, 440), parts=HAND),
    'palm': dict(src='hand-palm.webp', box=(40, 30, 340, 440), parts=HAND),
    'foot': dict(src='foot.webp', box=(60, -20, 440, 300), parts={
        'leg': ([(-FAR, -FAR), (FAR, -FAR), (FAR, 128), (-FAR, 128)], (158, 132), 38),
        'foot': ([(-FAR, 128), (FAR, 128), (396, 128), (396, FAR), (-FAR, FAR)], (158, 132), 38),
        'toes': ([(396, -FAR), (FAR, -FAR), (FAR, FAR), (396, FAR)], (397, 232), 24)}),
}
EDGE, SHADOW = (252, 248, 240), (58, 40, 20)


L255 = lambda a: Image.fromarray((a * 255).astype('uint8'))


def outline(px):
    """True where the paper hand or foot is: skin is much yellower than the page; its nails are holes in that, and are filled."""
    m = Image.fromarray(((px[..., 0].astype(int) - px[..., 2] > 42) * 255).astype('uint8')).filter(ImageFilter.MinFilter(5))
    ImageDraw.floodfill(m, (m.width * 43 // 100, m.height * 73 // 100), 128)          # only the piece in the middle, not a shadow beside it
    m = Image.fromarray(((np.asarray(m) == 128) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5))
    big = Image.new('L', (m.width + 4, m.height + 4)); big.paste(m, (2, 2)); ImageDraw.floodfill(big, (0, 0), 90)
    m = L255(np.asarray(big)[2:-2, 2:-2] != 90).filter(ImageFilter.GaussianBlur(4))   # a smooth, scissor-cut line
    return np.asarray(m) > 128


def cut(name, c):
    im = Image.open(HB / 'art' / c['src']).convert('RGB'); px = np.asarray(im); M = outline(px); H, W = M.shape
    bx, by, bw, bh = c['box']; k = W / bw; yy, xx = np.mgrid[:H, :W]
    P = lambda p: ((p[0] - bx) * k, (p[1] - by) * k)
    rim = np.asarray(L255(M).filter(ImageFilter.MaxFilter(13))) > 128                    # the white cut edge all round
    out = {}
    for n, (line, at, r) in c['parts'].items():
        q = Image.new('1', (W, H)); ImageDraw.Draw(q).polygon([P(p) for p in line], fill=1); a = P(at)
        near = np.asarray(q) | ((xx - a[0]) ** 2 + (yy - a[1]) ** 2 < (r * k) ** 2)
        skin, all_ = M & near, rim & near
        ys, xs = np.nonzero(all_); x0, x1, y0, y1 = max(0, xs.min() - 3), min(W, xs.max() + 4), max(0, ys.min() - 3), min(H, ys.max() + 4)
        s = np.asarray(L255(skin).filter(ImageFilter.GaussianBlur(1))).astype('float32')[..., None] / 255
        rgb = px * s + np.array(EDGE, 'float32') * (1 - s)
        pic = Image.fromarray(rgb.astype('uint8')); pic.putalpha(L255(all_).filter(ImageFilter.GaussianBlur(1))); pic = pic.crop((x0, y0, x1, y1))
        pad = 48; sh = Image.new('L', (pic.width + 2 * pad, pic.height + 2 * pad)); sh.paste(pic.getchannel('A'), (pad + 5, pad + 12))
        sh = sh.resize((sh.width // 4, sh.height // 4), Image.BOX).filter(ImageFilter.GaussianBlur(3.4)); shade = Image.new('RGBA', sh.size, SHADOW + (0,)); shade.putalpha(sh.point(lambda v: int(v * .3)))
        o = dict(x=round(bx + x0 / k, 2), y=round(by + y0 / k, 2), w=round(pic.width / k, 2), h=round(pic.height / k, 2), at=list(at), pad=round(pad / k, 2))
        for key, p, quality in (('src', pic, 86), ('shade', shade, 60)):
            f = OUT / f'{name}-{n}{"" if key == "src" else "-shade"}.webp'; p.save(f, quality=quality, method=6)
            o[key] = f'human-body/art/close/{f.name}?v=' + hashlib.md5(f.read_bytes()).hexdigest()[:8]
        out[n] = o
    return dict(box=list(c['box']), parts=out)


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    data = {n: cut(n, c) for n, c in VIEWS.items()}
    (HB / 'close-art.js').write_text('/* Made by art-brief/cut-close.py: do not change by hand. */\nwindow.BodyCloseArt = ' + json.dumps(data, separators=(',', ':')) + ';\n')
    for f in sorted(OUT.iterdir()): print(f.name, f.stat().st_size // 1024, 'KB')

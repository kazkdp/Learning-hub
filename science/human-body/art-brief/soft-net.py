#!/usr/bin/env python3
"""The people who bend like paper with no cuts (soft.js). One whole painting with the arms held out goes in; out come the
picture, its outline and a fine net that knows how much every small bit of the body follows each joint.

    pip install pillow numpy scipy
    python3 science/human-body/art-brief/soft-net.py            all the people below
    python3 science/human-body/art-brief/soft-net.py body       one

In:  art-brief/arms-out/<name>.webp    square, on flat magenta (#FF00FF)
Out: art/soft/<name>.webp, art/soft/<name>-mask.webp, soft-art.js

A new person: paint it, add its joints to PEOPLE (in the painting's own pixels, his right side, which is on our left), run this.
"""
import base64, json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve

HERE = Path(__file__).resolve().parent
APP = HERE.parent
# mid: the line down the middle; crotch: where the legs part; out: how far up from hanging the arms are painted, in degrees;
# to: where the painting sits in the app's picture of that person: [the middle, the top, how big one pixel is]
PEOPLE = {
    'body': dict(mid=1025, crotch=1147, out=55, to=[250.2, 8, 0.4407],
                 J=dict(neck=(1025, 340), shoulder=(806, 448), elbow=(545, 530), wrist=(262, 588),
                        hip=(921, 1006), knee=(916, 1428), ankle=(922, 1853))),
}
GRID = 12           # the net's squares, in pixels
SIZE = 1536         # the picture in the app
NAMES = ['armR', 'clavR', 'hipR', 'head', 'armL', 'clavL', 'hipL']


def key(path):
    """the figure without its magenta page"""
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    m = np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / 255, 0, 1)
    al = 1 - m
    c = (a - m[..., None] * np.array([255, 0, 255])) / np.maximum(al, .05)[..., None]
    ex = np.clip(np.minimum(c[..., 0], c[..., 2]) - c[..., 1] - 14, 0, None)   # pink left on the edges
    c[..., 0] -= ex
    c[..., 2] -= ex
    return np.clip(c, 0, 255).astype(np.uint8), np.clip((al - .72) / .24, 0, 1)


def make(name):
    P = PEOPLE[name]
    J, mid, crotch = P['J'], P['mid'], P['crotch']
    colour, alpha = key(HERE / 'arms-out' / (name + '.webp'))
    H, W = alpha.shape
    if H != W or W // GRID > 254:
        sys.exit(f'{name}: the painting must be square and at most 2048 across, not {W}x{H}')
    u = W / 2048                       # the distances below were measured on a 2048 painting
    M = alpha > .55
    lab, n = nd.label(M)
    M = nd.binary_erosion(lab == 1 + np.argmax(nd.sum(M, lab, range(1, n + 1))), iterations=2)
    yy, xx = np.mgrid[:H, :W]
    S = 4
    h, w = H // S, W // S
    m = M[S // 2::S, S // 2::S]
    Y, X = np.mgrid[:h, :w] * S + S // 2
    legs = X < mid
    idx = -np.ones((h, w), int)
    idx[m] = np.arange(m.sum())

    def solve(one, zero):
        """smooth from 0 to 1 through the painted body only, never across the gap between the legs"""
        N = m.sum()
        one = one & m
        zero = zero & m & ~one
        fix = (one | zero)[m]
        r, co, v, b, diag = [], [], [], np.zeros(N), np.zeros(N)
        for dy, dx in ((0, 1), (1, 0)):
            a = m[:h - dy, :w - dx] & m[dy:, dx:] & ~((legs[:h - dy, :w - dx] != legs[dy:, dx:]) & (Y[:h - dy, :w - dx] > crotch))
            p, q = idx[:h - dy, :w - dx][a], idx[dy:, dx:][a]
            for i, j in ((p, q), (q, p)):
                k = ~fix[i]
                r.append(i[k]); co.append(j[k]); v.append(-np.ones(k.sum()))
                np.add.at(diag, i[k], 1)
        diag[fix] = 1
        diag[diag == 0] = 1
        b[one[m]] = 1
        A = coo_matrix((np.r_[np.concatenate(v), diag], (np.r_[np.concatenate(r), np.arange(N)], np.r_[np.concatenate(co), np.arange(N)])), (N, N)).tocsr()
        o = np.zeros((h, w))
        o[m] = spsolve(A, b)
        return o

    F = {}
    sx, sy = J['shoulder']
    nx, ny = J['neck']
    hy = J['hip'][1]
    for side, U in (('R', X), ('L', 2 * mid - X)):      # U: across, counted from that side
        F['arm' + side] = solve(U < sx - 74 * u, (U > sx + 88 * u) | ((U > sx - 30 * u) & (Y > sy + 150 * u)) | ((U > sx + 40 * u) & (Y < sy - 40 * u)))
        F['clav' + side] = solve(U < sx - 20 * u, (U > mid - 30 * u) | ((U > sx - 30 * u) & (Y > sy + 230 * u)) | (Y < ny + 35 * u) & (U > sx + 60 * u))
        F['hip' + side] = solve((U < mid) & (Y > hy + 215 * u), (Y < hy - 78 * u) | ((U > mid) & (Y > crotch)) | (U > mid + 60 * u))
    F['head'] = solve(Y < ny - 55 * u, Y > ny + 44 * u)
    ok = m.astype(float)
    for k, f in F.items():            # a little past the painted edge the net follows evenly, so a folded edge stays smooth
        blur = lambda s: nd.gaussian_filter(np.where(m, f, 0), s) / np.maximum(nd.gaussian_filter(ok, s), 1e-3)
        F[k] = np.clip(np.where(nd.binary_dilation(m, iterations=6), f if k[:3] == 'hip' else blur(3), blur(7)), 0, 1)

    knots, tris, layers = [], [], []
    other = (xx >= mid) & (yy > crotch)
    low = (X >= mid) & (Y > crotch)
    for mk, lo in ((other & M, m & low), (M & ~other, m & ~low)):     # his left leg by itself, then everything else
        near = nd.distance_transform_edt(~lo, return_distances=False, return_indices=True)
        fat = nd.binary_dilation(mk, iterations=3)
        ids, part = {}, []

        def knot(gx, gy):
            if (gx, gy) not in ids:
                ids[gx, gy] = len(knots)
                py, px = min(gy * GRID // S, h - 1), min(gx * GRID // S, w - 1)
                iy, ix = (py, px) if gy * GRID < crotch - 40 * u else (near[0][py, px], near[1][py, px])
                knots.append([gx, gy] + [int(round(float(F[k][iy, ix]) * 255)) for k in NAMES])
            return ids[gx, gy]
        for gy in range(H // GRID + 1):
            for gx in range(W // GRID + 1):
                if fat[gy * GRID:gy * GRID + GRID, gx * GRID:gx * GRID + GRID].any():
                    q = [knot(gx, gy), knot(gx + 1, gy), knot(gx, gy + 1), knot(gx + 1, gy + 1)]
                    part.append((sum(knots[i][2] + knots[i][6] for i in q), q))
        start = len(tris)
        for _, (a, b, d, e) in sorted(part, key=lambda t: round(t[0] / 255, 2)):    # the arms come last, so a hanging arm lies on top of the body
            tris += [a, b, d, b, e, d]
        layers.append([start, len(tris) - start])

    inner = nd.binary_erosion(M, iterations=4)
    k = nd.distance_transform_edt(~inner, return_distances=False, return_indices=True)
    full = np.where(inner[..., None], colour, colour[k[0], k[1]]).astype('uint8')     # the colour runs on past the edge
    out = APP / 'art' / 'soft'
    out.mkdir(parents=True, exist_ok=True)
    small = lambda a: Image.fromarray(a).resize((SIZE, SIZE), Image.LANCZOS)
    small(full).save(out / (name + '.webp'), quality=90)
    soft = lambda a: np.asarray(Image.fromarray((a * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2)))
    small(np.dstack([soft(M & other), soft(M & ~other), soft(M)])).save(out / (name + '-mask.webp'), lossless=True)
    print(name, len(knots), 'knots,', len(tris) // 3, 'triangles')
    if len(knots) > 65535:
        sys.exit(name + ': too many knots')
    b64 = lambda a, t: base64.b64encode(np.array(a, dtype=t).tobytes()).decode()
    return dict(W=W, mid=mid, out=P['out'], to=P['to'], J=J, grid=GRID, n=len(knots), layers=layers,
                src=f'human-body/art/soft/{name}.webp', mask=f'human-body/art/soft/{name}-mask.webp',
                knots=b64(knots, 'u1'), tris=b64(tris, '<u2'))


if __name__ == '__main__':
    js = APP / 'soft-art.js'
    HEAD = '/* Made by art-brief/soft-net.py: don\'t edit by hand. */\nwindow.BodySoftArt = '
    old = json.loads(js.read_text()[len(HEAD):].rstrip().rstrip(';')) if js.exists() else {}
    for who in sys.argv[1:] or PEOPLE:
        old[who] = make(who)
    js.write_text(HEAD + json.dumps(old, separators=(',', ':')) + ';\n')

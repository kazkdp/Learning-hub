"""Learning Hub - the paper stage's art, step 2: light every piece of card and stack them (see masks.cjs).
Each piece gets a soft raised edge, paper fibre, a pale cut edge on its lit side and a shadow on the piece below.
python3 tools/make-turn-art/render.py <work folder>   writes kit/art/turn/*.webp    (needs numpy, scipy, Pillow)"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur, shift

W = sys.argv[1]
ONLY = sys.argv[2:]          # names to make, or nothing for all of them
OUT = os.path.join(os.path.dirname(__file__), '../../kit/art/turn')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)
L = np.array([-.42, -.62, .66]); L = L / np.linalg.norm(L)          # the light: above, from the left
SHADOW = np.array([52, 30, 22]) / 255

def paper(h, w):
    """Fibre: fine grain plus short strands, about -1..1"""
    n = rng.standard_normal((h, w)).astype(np.float32)
    g = blur(n, .8) * 1.6 + blur(rng.standard_normal((h, w)).astype(np.float32), (.7, 4)) * 2.2 + blur(rng.standard_normal((h, w)).astype(np.float32), (5, .9)) * 2.0
    return g / g.std()

def hexc(c): return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)]) / 255

def light(height):
    gy, gx = np.gradient(height)
    nz = 1 / np.sqrt(gx * gx + gy * gy + 1)
    return np.clip((-gx * L[0] - gy * L[1] + L[2]) * nz, 0, None) / L[2]

class Stack:
    def __init__(s, w, h, dome=1.0):
        s.dome = dome; s.w, s.h = w, h; s.rgb = np.zeros((h, w, 3), np.float32); s.a = np.zeros((h, w), np.float32); s.fib = paper(h, w)
    def over(s, col, a):
        """col over what is there, a = its cover"""
        na = a + s.a * (1 - a)
        s.rgb = np.where(na[..., None] > 1e-4, (col * a[..., None] + s.rgb * (s.a * (1 - a))[..., None]) / np.maximum(na, 1e-4)[..., None], 0); s.a = na
    def piece(s, m, col, lift, op=1.0, extra=None):
        k = s.w / 800
        if lift > 1.5:
            for sig, off, st in ((lift * .45 * k, lift * .5 * k, .42), (lift * 1.5 * k, lift * 1.6 * k, .30)):
                s.over(SHADOW, np.clip(shift(blur(m, sig), (off, off * .62), order=1), 0, 1) * st)
        hgt = blur(m, 2.2 * k) * 3.4 * k + blur(m, 9 * k) * 7 * k * s.dome + blur(m, 26 * k) * 10 * k * s.dome + s.fib * .055
        if extra is not None: hgt = hgt + extra
        lit = light(hgt)
        c = hexc(col) * (0.30 + 0.70 * np.clip(lit, .35, 1.32))[..., None]
        edge = np.clip(m - shift(m, (2.0 * k, 1.5 * k), order=1), 0, 1) if lift > 1.5 else 0 * m   # the pale cut edge, on the lit side
        c = c + (1 - c) * (blur(edge, .7) * .5)[..., None]
        c = c * (1 + s.fib * .014)[..., None]
        s.over(np.clip(c, 0, 1), m * op)
    def score(s, m):
        """a line pressed into the card"""
        d = blur(m, 1.3); g = d - shift(d, (2.4, 1.8), order=1)
        s.rgb = np.clip(s.rgb * (1 - .24 * d)[..., None] + .16 * np.clip(-g, 0, 1)[..., None], 0, 1)
    def save(s, name, scale):
        im = Image.fromarray((np.dstack([s.rgb, s.a]) * 255 + .5).clip(0, 255).astype(np.uint8), 'RGBA')
        im = im.resize((round(s.w * scale), round(s.h * scale)), Image.LANCZOS)
        f = os.path.join(OUT, name + '.webp'); im.save(f, quality=90, method=6, exact=False); print(name, im.size, os.path.getsize(f) // 1024, 'KB')

def mask(f): return np.asarray(Image.open(os.path.join(W, f)).convert('RGBA'), np.float32)[..., 3] / 255

meta = json.load(open(os.path.join(W, 'meta.json')))
for name, m in meta.items():
    if ONLY and name not in ONLY: continue
    st = Stack(m['w'], m['h'], .45 if name == 'hand' else .8)
    for p in m['parts']:
        a = mask(p['f'])
        if p['col'] == 'score': st.score(a)
        else: st.piece(a, p['col'], p['lift'])
    st.save(name, .5 if name == 'hand' else .45)

# ---------- the curtain: pleated card, in grey, so each app can tint it its own colour ----------
def curtain():
    w, h, n = 760, 1000, 9
    st = Stack(w, h); xs = np.arange(w, dtype=np.float32); ys = np.arange(h, dtype=np.float32)[:, None]
    edges = np.linspace(0, w, n + 1); order = list(range(1, n, 2)) + list(range(0, n, 2))      # the back pleats first
    for i in order:
        front = i % 2 == 0; pad = 17 if front else 6
        x0, x1 = edges[i] - pad, edges[i + 1] + pad
        sway = np.sin(ys / h * 2.4 + i * 1.7) * 4 * (ys / h)
        a = np.clip(xs - (x0 + sway) + .5, 0, 1) * np.clip((x1 + sway) - xs + .5, 0, 1)
        mid = (x0 + x1) / 2; u = (xs - mid) / ((x1 - x0) / 2)
        hem = h - 26 - (0 if front else 16) - 15 * np.clip(u, -1, 1) ** 2
        a = a * np.clip(hem - ys + .5, 0, 1)
        roll = np.broadcast_to(np.sqrt(np.clip(1 - np.clip(u, -1, 1) ** 2, 0, 1)) * (15 if front else 6), (h, w))
        st.piece(a.astype(np.float32), '#F4F4F4' if front else '#BDBDBD', 7 if front else 3, extra=roll)
    st.rgb *= (1 - .20 * np.exp(-ys / 90))[..., None]                                           # darker under the top board
    st.save('curtain', .8)
if not ONLY or 'curtain' in ONLY: curtain()

# ---------- the top board: a row of card scallops, in grey as well ----------
def valance():
    n, step, h = 6, 170, 150; w = step * (n + 2); st = Stack(w, h, .6)                          # one scallop spare at each end, cut off after
    st.fib[:, step * (n + 1):] = st.fib[:, step:step * 2]; st.fib[:, :step] = st.fib[:, step * n:step * (n + 1)]
    xs = np.arange(w, dtype=np.float32); ys = np.arange(h, dtype=np.float32)[:, None]
    for drop, col, off in ((138, '#DDDDDD', .5), (112, '#F8F8F8', 0)):
        u = ((xs / step + off) % 1) * 2 - 1
        a = np.clip((drop - 52 * (1 - np.sqrt(np.clip(1 - u * u, 0, 1)))) - ys + .5, 0, 1)
        st.piece(a.astype(np.float32), col, 6)
    st.rgb, st.a, st.w = st.rgb[:, step:-step], st.a[:, step:-step], step * n
    st.save('valance', 1)
if not ONLY or 'valance' in ONLY: valance()

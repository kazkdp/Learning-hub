"""python ice.py : paint Antarctica and Greenland white on the atlas maps. Run once, after atlas.py."""
from pathlib import Path
import numpy as np
from PIL import Image

art = Path(__file__).resolve().parents[1]/'art'
# x0, y0, x1, y1 as shares of the picture. A second list holds land to leave green.
ice = {'earth-flat': [(0, .868, 1, 1), (.387, 0, .482, .135)],
       'earth-west': [(0, .955, 1, 1), (.5, 0, .605, .085)],
       'earth-east': [(0, .955, 1, 1)]}
keep = {'earth-flat': [(.445, .092, .482, .135)]}

def area(shape, boxes):
    h, w = shape
    y, x = np.mgrid[:h, :w]/np.array([h, w])[:, None, None]
    out = np.zeros(shape, bool)
    for a, b, c, d in boxes:
        out |= (x >= a) & (x < c) & (y >= b) & (y < d)
    return out

for name, boxes in ice.items():
    file = art/(name+'.webp')
    a = np.array(Image.open(file).convert('RGBA')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    land = (g > b+20) & (r > b-10) & area(r.shape, boxes) & ~area(r.shape, keep.get(name, []))
    # Keep the paper's grain and its bevelled edge.
    tone = (g-178)[land, None]
    a[land, :3] = np.clip(np.array([236, 242, 246])+tone*.55, 0, 255)
    Image.fromarray(a.astype('uint8')).save(file, quality=90, method=6)

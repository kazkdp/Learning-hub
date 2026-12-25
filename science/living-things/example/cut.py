"""Cuts the sunflower minute's pieces from pictures Living Things already has. Nothing new is painted.
   python3 cut.py <learning-hub folder> <output folder>"""
import io, os, subprocess, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps
R, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
A = R + '/science/living-things/art/'
pic = lambda n: Image.open(A + n + '.webp').convert('RGBA')
old = subprocess.run(['git', '-C', R, 'show', '63f4982:science/living-things/art/reception/sunflower.webp'], capture_output=True).stdout
flower, stem, baby = Image.open(io.BytesIO(old)).convert('RGBA'), pic('plants/sunflowerStem'), pic('reception/sunLeaves')

def save(im, name, q=88): im.save(f'{OUT}/{name}.webp', quality=q, method=6)

def cut(im, box, poly=None, k=2, circle=None):
    """Crop, enlarge smoothly and keep only the shape."""
    c = im.crop(box); c = c.resize((c.width * k, c.height * k), Image.LANCZOS)
    m = Image.new('L', (c.width * 2, c.height * 2), 0); d = ImageDraw.Draw(m)
    if poly: d.polygon([((x - box[0]) * k * 2, (y - box[1]) * k * 2) for x, y in poly], fill=255)
    if circle: x, y, r = circle; d.ellipse([(x - r - box[0]) * k * 2, (y - r - box[1]) * k * 2, (x + r - box[0]) * k * 2, (y + r - box[1]) * k * 2], fill=255)
    m = m.resize(c.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(.8))
    c.putalpha(ImageChops.multiply(c.getchannel('A'), m)); return c

petal = cut(flower, (156, 0, 210, 88), [(174.5, 0), (181, 6), (190, 15), (198, 25), (204, 38), (206, 48), (204, 60), (201, 70), (196, 80), (194, 87), (181, 87), (172, 74), (164, 62), (160.5, 50), (161, 40), (165, 28), (169, 14), (172, 4)], 3)
petal = petal.rotate(-7, Image.BICUBIC, expand=True); petal = petal.crop(petal.getbbox()); save(petal, 'petal')
g = ImageOps.autocontrast(petal.convert('L')); sep = ImageOps.colorize(g, '#2f4a17', '#b3c65a', '#6f8f35').convert('RGBA'); sep.putalpha(petal.getchannel('A')); save(sep, 'sepal')
save(cut(flower, (130, 78, 254, 202), circle=(192, 140, 58), k=2), 'disc')
save(cut(stem, (182, 28, 334, 176), [(184, 28), (334, 28), (334, 176), (250, 160), (184, 158)]), 'leafA')
save(cut(stem, (181, 166, 334, 294), [(184, 172), (300, 166), (312, 178), (334, 190), (334, 294), (250, 284), (184, 280)]), 'leafB')
save(cut(baby, (169, 0, 334, 136), [(171, 0), (334, 0), (334, 136), (169, 136), (170, 110)], 1), 'baby')
for n in ['sunflowerSeed', 'can', 'sun', 'rays', 'moon', 'star', 'bee', 'drop']: save(pic('reception/' + n), 'seed' if n == 'sunflowerSeed' else n)

def tile(im, name, soft):
    """A texture that repeats with no seam: the slow shading is taken out, then it is mirrored."""
    im = im.convert('RGB'); low = im.filter(ImageFilter.GaussianBlur(soft)); mean = Image.new('RGB', im.size, tuple(int(v) for v in low.resize((1, 1), Image.BOX).getpixel((0, 0))))
    im = ImageChops.add(ImageChops.subtract(im, low, 1, 128), mean, 1, -128); w, h = im.size
    t = Image.new('RGB', (w * 2, h * 2)); t.paste(im, (0, 0)); t.paste(ImageOps.mirror(im), (w, 0)); t.paste(ImageOps.flip(t.crop((0, 0, w * 2, h))), (0, h)); t.save(f'{OUT}/{name}.webp', quality=80); print(name, t.size)
garden = pic('reception/garden')
tile(garden.crop((480, 815, 836, 1005)), 'soil', 30)
tile(ImageOps.autocontrast(pic('plants/lawn').crop((200, 420, 460, 600)).convert('L').filter(ImageFilter.UnsharpMask(1, 60, 0)), cutoff=1), 'grain', 14)

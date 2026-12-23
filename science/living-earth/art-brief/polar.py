"""python polar.py ne_50m_land.geojson (Natural Earth 1:50m public domain land)."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

# Orthographic, 0 degrees longitude down. Double sample for the cut edges.
n = 1440
r = n / 2 - 4
y, x = (np.indices((n,n)) - n/2) / r
rho = np.hypot(x,y)
lon = np.degrees(np.arctan2(x,y))
lat = np.degrees(np.arccos(rho.clip(0,1)))
mask = Image.new('L',(n,n))
pen = ImageDraw.Draw(mask)
for f in json.load(open(sys.argv[1]))['features']:
    g = f['geometry']
    for rings in g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]:
        for i, ring in enumerate(rings):
            a,b = np.radians(ring).T
            if b.max()<=0: continue
            d = np.cos(np.maximum(b,0))*r
            pen.polygon(list(zip(n/2+d*np.sin(a),n/2+d*np.cos(a))),0 if i else 255)
land = np.asarray(mask)>0
ice = (lat > 81 + 1.6*np.sin(x*32) + np.cos(y*43)*.8 + np.sin(y*105)*.32) | (land & (lon < -12) & (lon > -57-(lat-70)*.8) & (lat>59) & ((lon<-25)|(lat>68)))
sand = land & (lat>14+3*np.sin(x*12)) & (lat<33+2*np.cos(x*9)-np.maximum(lon-49,0)**2*.04) & (lon>-20)
def shade(layer):
    matte = Image.fromarray(layer.astype('uint8')*255)
    shadow = np.asarray(matte.filter(ImageFilter.GaussianBlur(6)),float)
    return (np.asarray(matte,float)-np.roll(shadow,(8,5),(0,1)))*.21
light = shade(land) + shade(ice) + shade(sand)*.65 - 46*rho**6 - 14*(x+y)
a = np.where(land[:,:,None],[142,184,69],[29,152,198])
a[ice]=[235,245,248]
a[sand]=[246,202,126]
grain = np.random.default_rng(5)
for size,amp in [(n,10),(n//5,7),(n//17,3)]:
    light += np.asarray(Image.fromarray(grain.normal(0,amp,(size,size)).astype('f')).resize((n,n)))
im = Image.fromarray((a+light[:,:,None]).clip(0,255).astype('uint8'))
im.putalpha(Image.fromarray((rho<=1).astype('uint8')*255))
im.resize((720,720),Image.Resampling.LANCZOS).save(Path(__file__).parents[1]/'art/earth-top.webp',quality=72)

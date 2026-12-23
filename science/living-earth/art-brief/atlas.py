"""python atlas.py /path/to/downloads (names in CREDITS.md). numpy, pillow, scipy."""
import csv, json, re, sys
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree
from PIL import Image, ImageDraw, ImageFilter

src = Path(sys.argv[1])
art = Path(__file__).resolve().parents[1]/'art'
def polygons(file):
    for f in json.load(open(src/file))['features']:
        g = f['geometry']
        for p in g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]:
            yield f['properties'], np.array(p[0])

def mask(paths):
    result = Image.new('L',(3600,1800))
    for p in paths:
        ImageDraw.Draw(result).polygon(list(map(tuple,p*[10,-10]+[1800,900])),255)
    return np.array(result)>0

land = mask(p for _,p in polygons('coast'))
plate = mask(p for f,p in polygons('plates') if f['Code']=='SA')
# Retain the perimeter of large plates, suppress subdivisions of small clusters.
big = set('AF AN SO IN AU EU NA SA NZ PA AR SU CA CO PS SC OK AM'.split())
lines = [np.array(f['geometry']['coordinates']) for f in json.load(open(src/'borders'))['features']
         if big.intersection(f['properties'][k] for k in ['PlateA','PlateB'])]
edges = np.concatenate(lines)
tree = cKDTree(edges)
def thin(points,n):
    # Farthest-point sample on a sphere, starting with the first observation.
    a,b = np.radians(points).T
    xyz = np.stack([np.sin(a)*np.cos(b),np.cos(a)*np.cos(b),np.sin(b)],axis=1)
    d,idx = 10,0
    for _ in range(n):
        yield points[idx]
        d = np.minimum(d,((xyz-xyz[idx])**2).sum(axis=1))
        idx = np.argmax(d)

quakes = [(float(r['longitude']),float(r['latitude'])) for r in csv.DictReader(open(src/'earthquakes')) if float(r['mag'])>=6.5]
dots = list(thin(quakes,250))
volcanoes = []
for row in (src/'volcanos').read_text().split('<Row>')[3:]:
    cells = re.findall('<Data[^>]*>(.*?)</Data>',row)
    if len(cells)<11: continue
    v = float(cells[10]),float(cells[9])
    if 'Kilauea' in cells[1]: hawaii = v
    if tree.query(v)[0]<2.7: volcanoes.append(v)
marks = [hawaii]+list(thin(volcanoes,59))
# Robinson interpolation. Raster and teaching points share the same projection.
latitudes = np.arange(0,91,5)
rx = [1,.9986,.9954,.99,.9822,.973,.96,.9427,.9216,.8962,.8679,.835,.7986,.7597,.7186,.6732,.6213,.5722,.5322]
ry = [0,.062,.124,.186,.248,.31,.372,.434,.4958,.5571,.6176,.6769,.7346,.7903,.8435,.8936,.9394,.9761,1]
def project(points,centre):
    a,b = np.asarray(points).T
    if centre is None:
        return a/180*np.interp(abs(b),latitudes,rx),-np.sign(b)*np.interp(abs(b),latitudes,ry)
    l,r = np.radians(a-centre),np.radians(b)
    return np.where(np.cos(l)>=0,np.cos(r)*np.sin(l),np.nan),-np.sin(r)

def shade(m):
    im = Image.fromarray(m.astype('uint8')*255)
    return (np.asarray(im,float)-np.roll(np.asarray(im.filter(ImageFilter.GaussianBlur(3)),float),(4,3),(0,1)))*.33

def colour(rgb,alpha,name,quality=80):
    im = Image.fromarray(rgb.clip(0,255).astype('uint8'))
    im.putalpha(Image.fromarray(alpha.astype('uint8')*255))
    im.save(art/(name+'.webp'),quality=quality)

pins = dict(UK=(-2,53),Canada=(-93,53),Australia=(134,-25),Brazil=(-40,-19),Africa=(-16,15))
near = dict(Japan=(143,38),Iceland=(-18,65),Andes=(-74,-25),NZ=(175,-40),Indonesia=(106,-10))
pins.update({k:tuple(edges[tree.query(v)[1]]) for k,v in near.items()})
pins.update(Hawaii=hawaii,Amazon=(-62,-4),Sahara=(12,23),north=(-153,70),ice=(24,-79),peak=(37,-3),grass=(-99,39),wet=(23,0),cold=(-45,67),mild=(173,-42))
print('Sample',len(dots),len(marks),pins)
# Smooth at source resolution. Nearest classified cell supplies missing coastline pixels.
from zipfile import ZipFile
from scipy.ndimage import distance_transform_edt, gaussian_filter
zones = np.zeros((360,720),dtype='uint8')
with ZipFile(src/'zones2') as z:
    for row in z.read(z.namelist()[0]).decode().splitlines()[1:]:
        b,a,k = row.split()
        zones[int((90-float(b))*2),int((180+float(a))*2)] = dict(A=1,B=2,C=3,D=3,E=4)[k[0]]
zones = zones[tuple(distance_transform_edt(zones==0,return_distances=False,return_indices=True))]
zones = 1+np.argmax([gaussian_filter((zones==k).astype(float),2.5) for k in range(1,5)],axis=0)
for k in ['UK','Amazon','Sahara','north','ice','grass','mild','cold','wet']:
    a,b = pins[k]
    print(k,zones[int(180-2*b),int(360+2*a)])
locations = []
for index,centre in enumerate([None,-52,127]):
    w,h = (1600,800) if not index else (880,880)
    y,x = np.mgrid[-1:1:complex(h),-1:1:complex(w)]
    if not index:
        lat = -np.sign(y)*np.interp(abs(y),ry,latitudes)
        lon = x*180/np.interp(abs(lat),latitudes,rx)
        alpha = abs(lon)<=180
    else:
        lat = -np.degrees(np.arcsin(y))
        lon = (centre+np.degrees(np.arctan2(x,np.sqrt((1-x*x-y*y).clip(0))))+180)%360-180
        alpha = x*x+y*y<=1
    ix = ((90-lat)*10).astype(int).clip(0,1799),((180+lon)*10).astype(int).clip(0,3599)
    m = land[ix]
    noise = np.random.default_rng(53).normal(0,9,(h,w))
    light = noise+shade(m)-8*(x+y)-(40*(x*x+y*y)**3 if index else 0)
    rgb = np.where(m[:,:,None],[147,186,79],[43,162,202])+light[:,:,None]
    name = ['earth-flat','earth-west','earth-east'][index]
    colour(rgb,alpha,name)
    if index<2:
        keys = np.where(m&alpha,zones[ix[0]//5,ix[1]//5],0)
        Image.fromarray((keys*50).astype('uint8')).save(art/(name+'-climate.webp'),lossless=True)
    if not index: colour(rgb,plate[ix]&alpha,'south-plate',56)
    factor = 2
    def coords(path):
        a,b = project(path,centre)
        return list(zip((a+1)*w/2*factor,(b+1)*h/2*factor))
    def layer(kind,paths):
        im = Image.new('RGBA',(w*factor,h*factor))
        pen = ImageDraw.Draw(im)
        for path in paths:
            pts = coords(path)
            for (a,b),(c,d) in zip(pts,pts[1:]):
                if abs(a-c)<w*.3:
                    pen.line((a,b,c,d),'#273447',10)
        if kind!='lines':
            for a,b in coords(dots if kind=='dots' else marks):
                if np.isnan(a): continue
                if kind=='dots': pen.ellipse((a-15,b-15,a+15,b+15),'#ffe36a','#4f271c',4)
                else: pen.polygon([(a,b-31),(a-27,b+21),(a+27,b+21)],'#d64e35','#fff5df',5)
        im = im.resize((w,h),Image.Resampling.LANCZOS)
        if kind=='lines':
            alpha = im.getchannel('A').point(lambda v: round(v/17)*17)
            im = Image.new('RGBA',(w,h),'#273447')
            im.putalpha(alpha)
        im.save(art/(name+'-'+kind+'.webp'),quality=82,lossless=kind=='lines')
    for kind in ('lines','dots','marks'): layer(kind,lines if kind=='lines' else [])
    table = {}
    for k,p in pins.items():
        a,b = project([p],centre)
        if np.isfinite(a[0]):
            table[k]=[round(75+a[0]*(46 if index else 72),2),round(50+b[0]*(46 if index else 36),2)]
    locations.append(table)
(art.parent/'atlas-points.js').write_text('// Generated by art-brief/atlas.py\nconst AtlasPoints = '+json.dumps(locations,indent=1)+';\n')
for name in ['South America','Africa']:
    im = Image.new('L',(700,800))
    for f,p in polygons('countries'):
        if f['CONTINENT']==name:
            start = -84 if name=='South America' else -20
            ImageDraw.Draw(im).polygon(list(map(tuple,(p-[start,0])*[9,-9]+[0,360])),255)
    colour(np.array([151,186,75])+noise[:800,:700,None],np.asarray(im)>0,name.lower().replace(' ','-'))

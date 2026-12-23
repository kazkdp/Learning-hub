'''Cuts the five world pictures into paper layers that move at different depths.
Run from the repository's top folder: python3 science/living-earth/art-brief/movement/cut-layers.py
The outlines are traced on world.webp; every season lines up with it. Land that a nearer layer hid is
filled with paper from the same picture, so nothing is empty when the layers slide apart.'''
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import numpy as np,os
A='science/living-earth/art/'
O=A+'layers/'
W,H=1536,1024
def mask(p):
    m=Image.new('L',(W*2,H*2),0);ImageDraw.Draw(m).polygon([(x*2,y*2) for x,y in p],fill=255);return m.resize((W,H),Image.LANCZOS)
front=[(0,790),(100,779),(200,759),(300,746),(400,755),(480,779),(559,792),(559,759),(546,759),(605,706),(664,759),(650,759),(650,791),(700,800),(760,821),(850,862),(940,887),(1000,894),(1100,926),(1200,957),(1300,969),(1400,977),(1536,976),(1536,1024),(0,1024)]
mid=[(0,612),(100,604),(200,603),(270,613),(340,628),(400,631),(565,638),(594,634),(604,605),(589,600),(592,578),(612,570),(640,569),(655,566),(672,562),(690,574),(718,566),(735,567),(750,590),(757,575),(780,563),(800,565),(812,578),(835,578),(850,579),(863,592),(860,606),(846,612),(848,635),(880,634),(940,617),(988,614),(905,577),(1284,577),(1300,566),(1320,554),(1345,544),(1370,542),(1395,548),(1418,562),(1432,577),(1536,577),(1536,1024),(0,1024)]
mt=[tuple(map(float,p.split())) for p in ["86 610","112 554","141 516","180 412","206 391","249 296","280 271","301 285","330 345","352 363","373 406","400 394","421 373","434 370","457 390","496 472","526 496","600 640","600 700","60 700"]]
far=[(0,513),(70,500),(90,483),(300,470),(518,490),(620,472),(665,494),(750,528),(820,528),(892,511),(1020,532),(1060,546),(1130,545),(1205,578),(1205,800),(0,800)]
def shade(m,dx=6,dy=5,r=7,o=.38):
    s=m.resize((W//2,H//2)).filter(ImageFilter.GaussianBlur(r/2)).resize((W,H));s=ImageChops.offset(s,dx,dy);s.paste(0,(0,0,W,12));return s.point(lambda v:int(v*o))
def out(name,rgb,m,q=84,sh=True):
    if sh:
        s=np.asarray(shade(m)).astype(float)/255;k=np.asarray(m).astype(float)/255;al=k+s*(1-k)
        c=(np.asarray(rgb)*k[...,None]+np.array([70,50,40])*(s*(1-k))[...,None])/np.maximum(al,1e-3)[...,None]
        im=Image.fromarray(np.dstack([c.clip(0,255),al*255]).astype('uint8'),'RGBA')
    else: im=rgb.convert('RGBA');im.putalpha(m)
    im.save(O+name+'.webp',quality=q,method=6);print(name,os.path.getsize(O+name+'.webp')//1024,'KB')
def til(t):
    t=np.concatenate([t,t[:,::-1]],1);t=np.concatenate([t,t[::-1]],0);return np.tile(t,(H//t.shape[0]+1,W//t.shape[1]+1,1))[:H,:W]
yy,xx=np.mgrid[0:H,0:W]
for v,name in[('summer','world'),('spring','world-spring'),('autumn','world-autumn'),('winter','world-winter'),('snow','world-snow')]:
    w=Image.open(A+name+'.webp').convert('RGB');a=np.asarray(w)
    # sky: the clear right side, mirrored across, and carried on down below the horizon
    strip=a[:530,760:1530];sky=np.concatenate([strip[:,::-1],strip],1)[:,:W];sky=np.concatenate([sky,sky[::-1][:494]],0)
    if v=='summer':Image.fromarray(sky[:H]).save(O+'sky.webp',quality=82)
    # far hills: fill where the mountain, forest and meadow hid them, with paper from the clear hill
    f=a.copy();t=a[545:565,880:900].mean((0,1));tex=a[502:552,618:676]
    yy,xx=np.mgrid[0:H,0:W]
    tile=np.tile(np.concatenate([np.concatenate([tex,tex[:,::-1]],1),np.concatenate([tex,tex[:,::-1]],1)[::-1]],0),(12,14,1))[:H,:W]
    hide=(np.asarray(mask(mt).filter(ImageFilter.MaxFilter(9)))>5)|(np.asarray(mask(mid).filter(ImageFilter.MaxFilter(9)))>5)|((xx<640)&(yy>470)&(xx>560))
    hs=Image.fromarray((hide*255).astype('uint8')).filter(ImageFilter.GaussianBlur(5));k=np.asarray(hs)[...,None]/255.
    f=f*(1-k)+tile*k;out('far-'+v,Image.fromarray(f.astype('uint8')),mask(far).filter(ImageFilter.MinFilter(9)))
    if v in('summer','snow'):out('mountain-'+v,w,mask(mt))
    # middle: carry the grass and sea on down behind the front hill
    g=a.copy();fm=np.asarray(mask(front).filter(ImageFilter.MaxFilter(13)))>5
    gr=til(a[688:735,310:460]);sa=til(a[852:880,930:1010]);k=np.clip((xx-835)/20,0,1)[...,None];fill=gr*(1-k)+sa*k
    sf=np.asarray(Image.fromarray((fm*255).astype('uint8')).filter(ImageFilter.GaussianBlur(4)))[...,None]/255.
    g=(g*(1-sf)+fill*sf).astype('uint8')
    gi=Image.fromarray(g)
    out('middle-'+v,gi,mask(mid));out('front-'+v,w,mask(front))

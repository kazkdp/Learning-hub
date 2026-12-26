import numpy as np, math, json
from PIL import Image, ImageDraw, ImageFilter
R='/home/user/learning-hub/science/human-body/'
g=np.array(Image.open(R+'art-brief/guides/body-front-v2.png').convert('RGB').crop((386,530,386+953,530+2042))).astype(int)
M=~((g[...,1]>200)&(g[...,0]<90)&(g[...,2]<90))
M=np.array(Image.fromarray((M*255).astype('uint8')).filter(ImageFilter.MinFilter(3)))>128
img=Image.open(R+'art/body-front-clothed.webp').convert('RGB')
W,H=img.size; C=477
s=2.002
J={'neck':(238.5,178),'shoulder':(137,226),'elbow':(112,374),'wrist':(76,500),'hip':(186,505),'knee':(188,706),'ankle':(186,922)}
J={k:(x*s,y*s) for k,(x,y) in J.items()}
def poly(pts):
    i=Image.new('L',(W,H)); ImageDraw.Draw(i).polygon([(x*s,y*s) for x,y in pts],fill=255); return np.array(i)>0
def disc(c,r):
    y,x=np.ogrid[:H,:W]; return (x-c[0])**2+(y-c[1])**2<=(r*s)**2
E_=J['elbow'];
# regions, viewer's left side
r={}
r['upper']=poly([(60,190),(168,188),(150,215),(147,270),(150,378),(60,378)])&poly([(0,150),(238,150),(238,400),(0,366)])
r['fore']=poly([(0,366),(150,378),(150,440),(125,520),(20,495)])
r['hand']=poly([(20,495),(48,488),(125,512),(125,640),(0,640)])
r['thigh']=poly([(100,505),(238.5,505),(238.5,706),(100,706)])
r['shin']=poly([(100,706),(238.5,706),(238.5,922),(100,922)])
r['foot']=poly([(100,922),(238.5,922),(238.5,1021),(100,1021)])
rad={'upper':(('shoulder',34),('elbow',25)),'fore':(('elbow',25),('wrist',17)),'hand':(('wrist',17),),'thigh':(('hip',44),('knee',31)),'shin':(('knee',31),('ankle',19)),'foot':(('ankle',19),)}
out={}
arm=r['upper']|r['fore']|r['hand']
for n in r:
    m=r[n].copy()
    lim={'upper':r['upper']|r['fore'],'fore':r['upper']|r['fore']|r['hand'],'hand':r['fore']|r['hand'],'thigh':None,'shin':r['thigh']|r['shin']|r['foot'],'foot':r['shin']|r['foot']}[n]
    for j,q in rad[n]:
        d=disc(J[j],q)
        if j=='shoulder': m|=d
        elif lim is not None: m|=(d&lim)
        else: m|=d&poly([(100,440),(238.5,440),(238.5,760),(100,760)])
    out[n]=m&M
head=(poly([(150,0),(330,0),(330,150),(262,178),(215,178),(150,150)])|disc(J['neck'],22)&poly([(0,150),(477,150),(477,230),(0,230)]))&M
allarm=out['upper']|out['fore']|out['hand']; leg=poly([(0,505),(477,505),(477,1021),(0,1021)])
torso=M.copy(); 
torsoL=~(r['upper']|r['fore']|r['hand'])
torso&=torsoL&torsoL[:,::-1] if False else torsoL
mir=lambda a: np.roll(a[:,::-1],2*C-W+1,axis=1)
torso&=~(mir(r['upper']|r['fore']|r['hand']))
torso&=~poly([(0,505),(477,505),(477,1021),(0,1021)])|disc(J['hip'],0)
torso&=~(poly([(150,0),(330,0),(330,150),(262,170),(215,170),(150,150)]))
out['head']=head; out['torso']=torso
for n in list(r): out[n+'R']=mir(out[n])&M
px=np.array(img)
def piece(m):
    a=Image.fromarray((m*255).astype('uint8'))
    inner=a.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(.8))
    edge=Image.new('RGB',(W,H),(251,247,238))
    rgb=Image.composite(img,edge,inner)
    rgb.putalpha(a.filter(ImageFilter.GaussianBlur(.8))); return rgb
P={n:piece(m) for n,m in out.items()}
